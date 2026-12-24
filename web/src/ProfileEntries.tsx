// SPDX-License-Identifier: MIT OR Apache-2.0
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { Api, errorText, literalClaimPayload, type ClaimKind, type ClaimPayload, type ClaimPeriodSeparator, type ClaimPeriodStyle, type ClaimRateWording, type ClaimRecord, type ClaimRendering, type ClaimVocabulary, type StructuredClaim, type EvidenceLink, type EvidencePrivacyClass, type EvidenceProvenance, evidenceOrigins, type EvidenceRecord, type EvidenceRevision, type EvidenceSourceType, evidencePrivacyClasses, evidenceSourceTypes, type PinnedClaim, type Profile, type ProfileRevision, type ProfileRevisionSummary, type RevisionPage } from './api';
import { ClaimUsedIn } from './ClaimUsage';
import { dateBounds } from './dates';
import { EvidenceCapture } from './EvidenceCapture';
import './ProfileEntries.css';

const kinds: { value: ClaimKind; label: string }[] = [
  { value: 'skill', label: 'Skills' }, { value: 'experience', label: 'Work experience' },
  { value: 'project', label: 'Projects' }, { value: 'education', label: 'Education' },
  { value: 'language', label: 'Languages' }, { value: 'certification', label: 'Certifications' },
  { value: 'identity', label: 'Identity facts' }, { value: 'preference', label: 'Preferences' },
  { value: 'other', label: 'Other facts' },
  { value: 'publication', label: 'Publications' }, { value: 'writing_fact', label: 'Personal writing facts' },
];
interface StructuredDraft { verb: string; subject: string; scope: string; value: string; unit: string; magnitude: string; change: string; per: string; rate_wording: ClaimRateWording | ''; measure: string; start: string; end: string; style: ClaimPeriodStyle | ''; separator: ClaimPeriodSeparator | '' }
interface ClaimDraft { id?: string; kind: ClaimKind; payload: ClaimPayload & { application_id?: string | null }; structured: StructuredDraft | null; legacyText: string; evidence_links: EvidenceLink[]; pinnedEvidence: EvidenceRevision[] }
const structuredKinds: ReadonlySet<ClaimKind> = new Set(['experience', 'project']);
const orderedKinds: Partial<Record<ClaimKind, true>> = { experience: true, project: true, education: true, publication: true };
const emptyStructured: StructuredDraft = { verb: 'built', subject: '', scope: '', value: '', unit: 'percent', magnitude: '', change: '', per: '', rate_wording: '', measure: '', start: '', end: '', style: '', separator: '' };
const rateWordingLabels: Record<ClaimRateWording, string> = {
  per: 'Per', a: 'A', an: 'An', each: 'Each', every: 'Every',
  adverbial: 'Adverb (daily, weekly, monthly, quarterly, yearly)', annual: 'Annually (year only)',
};
const periodStyleLabels: Record<ClaimPeriodStyle, string> = {
  parenthetical: 'Parenthetical (2021–2022)', in_year: 'In year (in 2022)', range: 'Range (2021–2022, without parentheses)',
};
const periodSeparatorLabels: Record<ClaimPeriodSeparator, string> = {
  hyphen: 'Hyphen (-)', en_dash: 'En dash (–)', em_dash: 'Em dash (—)',
};

function isSingleYear(draft: StructuredDraft): boolean {
  return /^\d{4}$/.test(draft.start) && draft.start === draft.end;
}

function wordingErrorOf(draft: StructuredDraft): string {
  if (draft.value && draft.rate_wording) {
    if (!draft.per) return 'Choose a metric rate for the selected rate wording.';
    if (draft.rate_wording === 'annual' && draft.per !== 'year') return 'Annually requires the year metric rate.';
  }
  if ((draft.start || draft.end) && draft.style === 'in_year' && !isSingleYear(draft)) return 'In year wording requires matching year-only start and end dates.';
  return '';
}

function draftOf(claim: StructuredClaim): StructuredDraft {
  const metric = claim.metric;
  return { verb: claim.verb, subject: claim.subject, scope: claim.scope ?? '', value: metric?.value ?? '', unit: metric?.unit ?? 'percent',
    magnitude: metric?.magnitude ?? '', change: metric?.change ?? '', per: metric?.per ?? '', rate_wording: metric?.rate_wording ?? '', measure: metric?.measure ?? '',
    start: claim.period?.start ?? '', end: claim.period?.end ?? '', style: claim.period?.style ?? '', separator: claim.period?.separator ?? '' };
}

type DateErrors = Partial<Record<'period_start' | 'period_end' | 'start_date' | 'end_date', string | undefined>>;
const datePartner = { period_start: 'period_end', period_end: 'period_start', start_date: 'end_date', end_date: 'start_date' } as const;
const periodFormats = 'YYYY or YYYY-MM';
const dateFormats = 'YYYY, YYYY-MM or YYYY-MM-DD';

function rangeErrors(start: string, end: string, formats: string): { start?: string; end?: string } {
  const bounds = (value: string) => formats === periodFormats && value.length > 7 ? null : dateBounds(value);
  const invalid = `Use a real calendar date in ${formats} format, for example 2021-03.`;
  const from = bounds(start); const to = bounds(end);
  const errors: { start?: string; end?: string } = {};
  if (start && !from) errors.start = invalid;
  if (end && !to) errors.end = invalid;
  else if (from && to && from[0] > to[1]) errors.end = 'The end cannot be before the start.';
  return errors;
}

function dateErrorsOf(claim: ClaimDraft): DateErrors {
  const period = claim.structured ? rangeErrors(claim.structured.start, claim.structured.end, periodFormats) : {};
  const dates = rangeErrors(claim.payload.start_date ?? '', claim.payload.end_date ?? '', dateFormats);
  return {
    ...(period.start && { period_start: period.start }), ...(period.end && { period_end: period.end }),
    ...(dates.start && { start_date: dates.start }), ...(dates.end && { end_date: dates.end }),
  };
}

function DateField({ id, label, formats, value, required, error, onChange }: {
  id: string; label: string; formats: string; value: string; required?: boolean; error: string | undefined; onChange: (value: string) => void;
}) {
  return <><label>{label}<input id={id} placeholder={formats} required={required} value={value} aria-invalid={!!error} aria-describedby={error && `${id}-error`} onChange={event => onChange(event.target.value)} /></label>
    {error && <p className="error" id={`${id}-error`}>{error}</p>}</>;
}

/** The server refuses surrounding spaces. String.trim() would also drop characters it keeps, such as U+FEFF. */
function withoutOuterSpaces(value: string): string { return value.replace(/^ +| +$/g, ''); }

/** Omitted optional parts stay absent; nothing is inferred to fill them. */
function claimOf(draft: StructuredDraft): StructuredClaim {
  const claim: StructuredClaim = { schema_version: 1, verb: draft.verb, subject: withoutOuterSpaces(draft.subject) };
  const scope = withoutOuterSpaces(draft.scope); const measure = withoutOuterSpaces(draft.measure);
  if (scope) claim.scope = scope;
  if (draft.value) {
    claim.metric = { value: draft.value, unit: draft.unit };
    if (draft.magnitude) claim.metric.magnitude = draft.magnitude;
    if (draft.change) claim.metric.change = draft.change;
    if (draft.per) claim.metric.per = draft.per;
    if (draft.rate_wording) claim.metric.rate_wording = draft.rate_wording;
    if (measure) claim.metric.measure = measure;
  }
  if (draft.start && draft.end) {
    claim.period = { start: draft.start, end: draft.end };
    if (draft.style) claim.period.style = draft.style;
    if (draft.separator) claim.period.separator = draft.separator;
  }
  return claim;
}

function contextOf(payload: ClaimPayload): Omit<ClaimPayload, 'text'> {
  const context: Partial<ClaimPayload> = { ...payload };
  delete context.text;
  return context;
}
export function EvidenceProvenanceSummary({ provenance }: { provenance: EvidenceProvenance }) {
  const withheld = provenance.privacy_class === 'confidential' || provenance.employer_owned;
  return <p className="evidence-provenance">Source type: {evidenceSourceTypes[provenance.source_type]} · Origin: {evidenceOrigins[provenance.origin]} · Privacy: {evidencePrivacyClasses[provenance.privacy_class]}{provenance.employer_owned ? ' · Employer-owned' : ''}{withheld ? ' · Content withheld from models' : ''}</p>;
}
interface EvidenceDraft { id?: string; text: string; source: string; attestation: boolean; source_type: EvidenceSourceType | ''; privacy_class: EvidencePrivacyClass | ''; employer_owned: boolean }
interface ArchiveChoice { kind: 'claim' | 'evidence'; id: string; text: string }
interface ClassificationDraft { id: string; privacy_class: EvidencePrivacyClass; employer_owned: boolean }


function ClaimWords({ claim }: { claim: PinnedClaim }) {
  const payload = literalClaimPayload(claim);
  return <><p>{claim.rendering}</p>
    {claim.grounding_issue === 'literal_claim_not_grounded' && <p className="hint">Needs attention: this statement is not present as a whole phrase in a pinned supporting source and excerpt. The original saved entry is unchanged. Edit the entry and save a supported new revision.</p>}
    {claim.needs_attention && structuredKinds.has(claim.kind) && !('claim' in claim.revision.payload) && <p className="hint">Needs attention: this statement is still free text. Edit the entry to restructure it as a claim.</p>}
    {(payload.organization || payload.role) && <p>{[payload.role, payload.organization].filter(Boolean).join(' · ')}</p>}
    {(payload.start_date || payload.end_date) && <p>{payload.start_date || 'Start not supplied'} — {payload.end_date || 'End not supplied'}</p>}
    {payload.proficiency && <p>Proficiency: {payload.proficiency}</p>}
    {payload.project_url && <p>Project reference (not fetched): <code>{payload.project_url}</code></p>}
    {claim.kind === 'publication' && <p>{payload.include_in_resume === false ? 'Excluded from résumé' : 'Included in résumé'}{payload.citation_url && <> · Citation reference (not fetched): <code>{payload.citation_url}</code></>}</p>}
    {claim.kind === 'writing_fact' && !payload.text.trim() && <p>Blank draft — not useful writing input.</p>}
    <details><summary>Evidence and authorship · revision {claim.revision.revision_no}</summary>
      <p>Owner assertion by {claim.revision.author_owner_id} · {claim.revision.created_at}. Not independently verified.</p>
      <p>Claim revision {claim.revision.id} · SHA-256 {claim.revision.content_sha256}</p>
      {claim.revision.evidence_links.map(link => <blockquote key={link.evidence_revision_id}><p>{link.excerpt}</p>
        <p>{link.support_kind.replaceAll('_', ' ')} · {link.evidence.payload.source}</p><EvidenceProvenanceSummary provenance={link.evidence.provenance} /><p>{link.evidence.payload.text}</p>
        <small>Evidence revision {link.evidence_revision_id} · {link.evidence.created_at} · owner {link.evidence.author_owner_id} · SHA-256 {link.evidence.content_sha256}</small></blockquote>)}
    </details></>;
}

function InterviewPreparation({ claim, profile, label, disabled }: { claim: PinnedClaim; profile: Profile; label: string; disabled: boolean }) {
  const [open, setOpen] = useState(false);
  const regionId = `interview-${claim.revision.id}`;
  const links = open ? claim.revision.evidence_links.map(link => {
    const current = profile.evidence.find(item => !item.archived && item.current_revision_id === link.evidence_revision_id && item.revision.id === link.evidence_revision_id);
    const reason = link.support_kind === 'context' ? 'Context-only links are not supporting evidence.'
      : !current ? 'This source revision is no longer current and selected. Review and explicitly re-link the entry.'
      : current.revision.provenance.privacy_class === 'confidential' || current.revision.provenance.employer_owned ? 'Confidential or employer-owned content is withheld from interview questions.'
      : null;
    return { link, current, reason };
  }) : [];
  const available = !claim.grounding_issue && links.some(item => item.reason === null);
  return <div>
    <button className="secondary" disabled={disabled} aria-expanded={open} aria-controls={regionId} onClick={() => setOpen(!open)}>Interview preparation for {label}</button>
    {open && <section id={regionId} aria-label={`Interview preparation for ${label}`}>
      <h4>Source-specific interview questions</h4>
      <p>Model-free, for this saved entry only. Questions are not answers or verified facts. Nothing is saved or sent to a model.</p>
      <p>Claim revision {claim.revision.id} · Profile revision {profile.current_revision.id}</p>
      {!available && <p role="status">Interview preparation unavailable. {claim.grounding_issue
        ? 'This saved statement is not grounded as a whole phrase. Review and save a supported entry first.'
        : 'No eligible supporting source is available. Review the source links below; no substitute questions are generated.'}</p>}
      {!claim.grounding_issue && links.map(({ link, current, reason }, index) => {
        const citationId = `${regionId}-source-${index + 1}`;
        return reason ? <p key={link.evidence_revision_id}>Source revision {link.evidence_revision_id}: {reason}</p>
          : current && <section key={link.evidence_revision_id} aria-labelledby={citationId}>
            <h5 id={citationId}>Source {index + 1}: {current.revision.payload.source}</h5>
            <EvidenceProvenanceSummary provenance={current.revision.provenance} />
            <p>{link.support_kind === 'user_asserted' ? 'Owner-asserted support; not independently verified.' : 'Direct supporting link; not independent verification.'}</p>
            <p>Evidence revision {link.evidence_revision_id} · SHA-256 {current.revision.content_sha256}</p>
            <ol>
              <li>What was your personal contribution to “{link.excerpt}”, and what was contributed by others?</li>
              <li>In source {index + 1} above, which words support this entry, and what does the excerpt not establish?</li>
              <li>Does the excerpt in source {index + 1} above substantiate an outcome or measurement? Explain the method and uncertainty without inventing numbers.</li>
            </ol>
          </section>;
      })}
      {!claim.grounding_issue && links.length === 0 && <p>No supporting source links are saved for this entry.</p>}
    </section>}
  </div>;
}

export function ProfileEntries({ api, profile, disabled, onProfile, onDirtyChange, onBusyChange, applicationId }: {
  api: Api; profile: Profile; disabled: boolean; onProfile: (value: Profile) => void;
  onDirtyChange: (value: boolean) => void; onBusyChange: (value: boolean) => void; applicationId?: string;
}) {
  const [claim, setClaim] = useState<ClaimDraft | null>(null);
  const [section, setSection] = useState<ClaimKind | 'sources' | 'history'>(applicationId ? 'writing_fact' : 'skill');
  const [evidence, setEvidence] = useState<EvidenceDraft | null>(null);
  const [classification, setClassification] = useState<ClassificationDraft | null>(null);
  const [archive, setArchive] = useState<ArchiveChoice | null>(null);
  const [entryBusy, setBusy] = useState(false);
  const [captureBusy, setCaptureBusy] = useState(false);
  const [captureDirty, setCaptureDirty] = useState(false);
  const [error, setError] = useState('');
  const [dateErrors, setDateErrors] = useState<DateErrors>({});
  const [notice, setNotice] = useState('');
  const [comparison, setComparison] = useState<Profile | null>(null);
  const [history, setHistory] = useState<ProfileRevisionSummary[] | null>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const [preview, setPreview] = useState<ProfileRevision | null>(null);
  const [restoreConfirmed, setRestoreConfirmed] = useState(false);
  const [undoEntry, setUndoEntry] = useState<{ id: string; text: string } | null>(null);
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const latestProfile = useRef(profile); latestProfile.current = profile;
  const mutation = useRef<{ fingerprint: string; key: string } | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const claimInput = useRef<HTMLTextAreaElement>(null);
  const subjectInput = useRef<HTMLInputElement>(null);
  const [vocabulary, setVocabulary] = useState<ClaimVocabulary | null>(null);
  const [vocabularyError, setVocabularyError] = useState('');
  const [vocabularyAttempt, setVocabularyAttempt] = useState(0);
  const [rendering, setRendering] = useState<string | null>(null);
  const [renderingError, setRenderingError] = useState('');
  const evidenceInput = useRef<HTMLTextAreaElement>(null);
  const claimOpen = claim !== null;
  const evidenceOpen = evidence !== null;
  useEffect(() => { if (claimOpen) (claimInput.current ?? subjectInput.current)?.focus(); }, [claimOpen]);
  const structuredOpen = !!claim?.structured;
  useEffect(() => {
    if (!structuredOpen || vocabulary) return;
    const controller = new AbortController();
    setVocabularyError('');
    api.request<ClaimVocabulary>('/claims/vocabulary', 'GET', undefined, undefined, false, controller.signal)
      .then(value => { if (!controller.signal.aborted) setVocabulary(value); },
        (failure: unknown) => { if (!controller.signal.aborted) setVocabularyError(errorText(failure)); });
    return () => controller.abort();
  }, [api, structuredOpen, vocabulary, vocabularyAttempt]);
  const structuredDraft = claim?.structured;
  const wordingError = structuredDraft ? wordingErrorOf(structuredDraft) : '';
  // A half-typed or reversed period pauses the preview; saving reports it beside its field.
  const periodPending = !!structuredDraft?.start && !!structuredDraft.end && Object.keys(rangeErrors(structuredDraft.start, structuredDraft.end, periodFormats)).length > 0;
  const renderable = structuredDraft?.subject.trim() && !wordingError && !periodPending ? JSON.stringify(claimOf(structuredDraft)) : '';
  useEffect(() => {
    setRendering(null);
    setRenderingError('');
    if (!renderable) return;
    // The server renderer is the only renderer, so the preview matches the saved profile and PDF.
    const controller = new AbortController();
    api.request<ClaimRendering>('/claims/render', 'POST', { claim: JSON.parse(renderable) as StructuredClaim }, undefined, false, controller.signal)
      .then(value => { if (!controller.signal.aborted) setRendering(value.rendering); },
        (failure: unknown) => { if (!controller.signal.aborted) setRenderingError(errorText(failure)); });
    return () => controller.abort();
  }, [api, renderable, structuredDraft]);
  useEffect(() => { if (evidenceOpen) evidenceInput.current?.focus(); }, [evidenceOpen]);
  const localDirty = !!(claim || evidence || classification || archive);
  const dirty = localDirty || captureDirty;
  const busy = entryBusy || captureBusy;
  const locked = busy || disabled;
  useEffect(() => { onDirtyChange(dirty); }, [dirty, onDirtyChange]);
  useEffect(() => { onBusyChange(busy); }, [busy, onBusyChange]);
  useEffect(() => { if (error) errorRef.current?.focus(); }, [error]);
  useEffect(() => {
    if (!dirty) return;
    const prevent = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener('beforeunload', prevent);
    return () => window.removeEventListener('beforeunload', prevent);
  }, [dirty]);

  async function read(action: () => Promise<void>) {
    setBusy(true); setError(''); setNotice('');
    try { await action(); } catch (failure) { setError(errorText(failure)); } finally { setBusy(false); }
  }
  async function mutate(path: string, method: string, body?: unknown) {
    setBusy(true); setError(''); setNotice('');
    const fingerprint = JSON.stringify({ path, method, body, version: profile.version });
    if (mutation.current?.fingerprint !== fingerprint) mutation.current = { fingerprint, key: crypto.randomUUID() };
    try {
      let value = await api.request<Profile>(path, method, body, profile.version, mutation.current.key);
      if (applicationId) value = await api.getProfile(applicationId);
      if (!mounted.current) return;
      if (value.id !== latestProfile.current.id || value.version < latestProfile.current.version) {
        setError('A newer profile arrived while saving. Your editor remains here; compare the current profile before continuing.'); return;
      }
      if (archive?.kind === 'claim' && method === 'DELETE') setUndoEntry({ id: archive.id, text: archive.text });
      if (path.endsWith('/restore') && path.startsWith('/claims/')) setUndoEntry(null);
      mutation.current = null; onProfile(value); setClaim(null); setEvidence(null); setClassification(null); setArchive(null);
      setComparison(null); setHistory(null); setPreview(null); setRestoreConfirmed(false);
      setNotice(path.endsWith('/classification') ? 'Source classification updated. Source revisions and claim pins are unchanged.' : `Saved profile revision ${value.current_revision.revision_no}. Earlier content revisions are unchanged; source classification always reflects the current record.`);
    } catch (failure) { setError(errorText(failure)); } finally { setBusy(false); }
  }
  function editClaim(value: ClaimRecord) {
    const saved = value.revision.payload;
    const structured = 'claim' in saved ? draftOf(saved.claim) : structuredKinds.has(value.kind) ? { ...emptyStructured } : null;
    setError(''); setDateErrors({}); setNotice(''); setClaim({ id: value.id, kind: value.kind, payload: literalClaimPayload(value), structured, legacyText: value.needs_attention && structuredKinds.has(value.kind) && !('claim' in saved) ? value.rendering : '',
      evidence_links: value.revision.evidence_links.map(({ evidence_revision_id, support_kind, excerpt }) => ({ evidence_revision_id, support_kind, excerpt })),
      pinnedEvidence: value.revision.evidence_links.map(link => link.evidence) });
  }
  function editEvidence(value: EvidenceRecord) {
    setError(''); setNotice(''); const { source_type, privacy_class, employer_owned } = value.revision.provenance;
    setEvidence({ id: value.id, text: value.revision.payload.text, source: value.revision.payload.source, attestation: value.revision.payload.source === 'Owner attestation', source_type, privacy_class, employer_owned });
  }
  function changeDate(edited: keyof DateErrors, next: ClaimDraft) {
    // The edited date is judged again on save; its partner keeps a message only while that still applies.
    const partner = datePartner[edited];
    setDateErrors(current => ({ ...current, [edited]: undefined, [partner]: current[partner] && dateErrorsOf(next)[partner] }));
  }
  function payloadField(field: keyof ClaimPayload, value: string) {
    if (!claim) return;
    const payload = { ...claim.payload };
    if (field !== 'text' && !value) delete payload[field];
    else Object.assign(payload, { [field]: value });
    const next = { ...claim, payload };
    if (field === 'start_date' || field === 'end_date') changeDate(field, next);
    setClaim(next);
  }
  function structuredField<K extends keyof StructuredDraft>(field: K, value: StructuredDraft[K]) {
    if (!claim?.structured) return;
    const next = { ...claim, structured: { ...claim.structured, [field]: value } };
    if (field === 'start') changeDate('period_start', next);
    if (field === 'end') changeDate('period_end', next);
    setClaim(next);
  }
  function changeLink(index: number, update: Partial<EvidenceLink>) {
    if (claim) setClaim({ ...claim, evidence_links: claim.evidence_links.map((link, position) => position === index ? { ...link, ...update } : link) });
  }
  function submitClaim(event: FormEvent) {
    event.preventDefault(); if (!claim || (claim.structured && (!vocabulary || wordingErrorOf(claim.structured)))) return;
    const invalidDates = dateErrorsOf(claim); const [firstInvalid] = Object.keys(invalidDates);
    if (firstInvalid) {
      // The message must be attached before focus arrives so screen readers read it with the field.
      flushSync(() => { setError(''); setNotice(''); setDateErrors(invalidDates); });
      document.getElementById(`${firstInvalid}${idSuffix}`)?.focus();
      return;
    }
    void mutate(claim.id ? `/claims/${encodeURIComponent(claim.id)}` : '/claims', claim.id ? 'PUT' : 'POST', {
      kind: claim.kind, payload: claim.structured ? { ...contextOf(claim.payload), claim: claimOf(claim.structured) } : claim.payload, evidence_links: claim.evidence_links,
    });
  }
  function submitEvidence(event: FormEvent) {
    event.preventDefault(); if (!evidence) return;
    const { source_type, privacy_class, employer_owned } = evidence;
    if (!source_type || (!evidence.id && !privacy_class)) { setError('Choose the source type and privacy class.'); return; }
    void mutate(evidence.id ? `/evidence/${encodeURIComponent(evidence.id)}` : '/evidence', evidence.id ? 'PUT' : 'POST', {
      payload: { text: evidence.text, source: evidence.attestation ? 'Owner attestation' : evidence.source },
      provenance: evidence.id ? { source_type } : { source_type, privacy_class, employer_owned },
    });
  }
  async function loadHistory(before?: number) {
    await read(async () => {
      const page = await api.request<RevisionPage>(`/profile/revisions${before === undefined ? '' : `?before=${before}`}`);
      setHistory(existing => before === undefined ? page.items : [...(existing ?? []), ...page.items]); setCursor(page.next_cursor);
    });
  }
  function move(value: ClaimRecord, target: ClaimRecord | undefined) {
    if (!target) return;
    if (orderedKinds[value.kind]) {
      const ids = profile.current_revision.claims.filter(item => item.kind === value.kind).map(item =>
        item.id === value.id ? target.revision.id : item.id === target.id ? value.revision.id : item.revision.id);
      void mutate(`/profile/sections/${value.kind}/order`, 'POST', { revision_ids: ids, mode: 'manual' });
    } else {
      const ids = profile.current_revision.snapshot.claim_revision_ids.map(id =>
        id === value.revision.id ? target.revision.id : id === target.revision.id ? value.revision.id : id);
      void mutate('/profile', 'PUT', { ...profile.current_revision.snapshot, claim_revision_ids: ids });
    }
  }
  const sources = new Map(profile.evidence.map(item => [item.revision.id, item.revision]));
  for (const item of claim?.pinnedEvidence ?? []) sources.set(item.id, item);
  const visibleKinds = applicationId ? [{ value: 'writing_fact' as const, label: 'Application writing facts' }] : kinds;
  const inScope = (item: PinnedClaim) => item.kind !== 'writing_fact'
    ? !applicationId : (literalClaimPayload(item).application_id ?? null) === (applicationId ?? null);
  const currentClaims = profile.current_revision.claims.filter(inScope);
  const usefulCount = (kind: ClaimKind) => currentClaims.filter(entry => entry.kind === kind && (kind !== 'writing_fact' || literalClaimPayload(entry).text.trim())).length;
  const idSuffix = applicationId ?? '';
  return <>
    <section className="panel profile-entries" aria-labelledby={`profile-entries-title${applicationId ?? ''}`}><h2 id={`profile-entries-title${applicationId ?? ''}`}>{applicationId ? 'Application writing input' : 'Profile entries'}</h2>
      <p>Record only facts you supply. Every nonblank saved entry pins an exact source revision or explicit owner attestation. Source links and owner authorship are not independent verification.</p>
      <nav aria-label="Profile sections" className="profile-section-selector">
        {[...visibleKinds, { value: 'sources' as const, label: 'Sources' }, ...(!applicationId ? [{ value: 'history' as const, label: 'History' }] : [])].map(item => {
          const count = item.value === 'sources' ? profile.evidence.length : item.value === 'history' ? null : usefulCount(item.value as ClaimKind);
          return <button key={item.value} type="button" className="secondary" aria-pressed={section === item.value}
            aria-describedby={count === null ? undefined : `profile-section-count-${item.value}${idSuffix}`}
            disabled={busy || (dirty && section !== item.value)} onClick={() => setSection(item.value as ClaimKind | 'sources' | 'history')}>
            {item.label}{count !== null && <span className="profile-section-count" aria-hidden="true">{count}</span>}
          </button>;
        })}
      </nav>
      <div className="profile-section-counts">
        {visibleKinds.map(item => <span key={item.value} id={`profile-section-count-${item.value}${idSuffix}`}>{usefulCount(item.value)} {item.value === 'writing_fact' ? 'useful writing facts' : 'saved entries'}</span>)}
        <span id={`profile-section-count-sources${idSuffix}`}>{profile.evidence.length} saved sources</span>
      </div>
      {dirty && <p className="profile-buffer-notice" role="status">An entry, source or archive confirmation is open. Save or discard changes, or keep the active record, before switching sections.</p>}
      {disabled && <p className="hint">Save or discard identity changes before editing entries or sources.</p>}
      <div className="error" ref={errorRef} tabIndex={-1} role="alert" hidden={!error}>{error}</div><p role="status">{notice}</p>
      {error && <button className="secondary" disabled={locked} onClick={() => { void read(async () => { setComparison(await api.getProfile(applicationId)); }); }}>Load latest profile for comparison</button>}
      {comparison && <div className="comparison"><h3>Latest saved profile · revision {comparison.current_revision.revision_no}</h3>
        <p>{comparison.current_revision.snapshot.display_name} · {comparison.current_revision.snapshot.headline}</p>
        <p className="profile-description-preview">Description: {comparison.current_revision.snapshot.description || 'Not supplied'}</p>
        {comparison.current_revision.claims.filter(inScope).map(item => <div key={item.id}><strong>{item.kind}</strong><ClaimWords claim={item} /></div>)}
        {comparison.evidence.map(item => <blockquote key={item.id}><p>{item.revision.payload.source}</p><EvidenceProvenanceSummary provenance={item.revision.provenance} /><p>{item.revision.payload.text}</p></blockquote>)}
        <p>Your open editor remains unchanged. Rebasing changes the save precondition, not the entry text. Archived entries cannot be revived by saving an old editor.</p>
        <button className="secondary" disabled={locked} onClick={() => { onProfile(comparison); setComparison(null); setNotice('Latest version selected explicitly. Review your retained text before saving.'); }}>Use latest version and retain my editor</button>
      </div>}
      {undoEntry && <div className="comparison"><p>Archived: {undoEntry.text}</p><button className="secondary" disabled={locked || dirty} onClick={() => { void mutate(`/claims/${encodeURIComponent(undoEntry.id)}/restore`, 'POST', {}); }}>Undo entry archive, keeping later additions</button></div>}
      {visibleKinds.filter(kind => kind.value === section).map(kind => {
        const entries = currentClaims.filter(item => item.kind === kind.value);
        return <section key={kind.value} aria-labelledby={`profile-${kind.value}${idSuffix}`}><h3 id={`profile-${kind.value}${idSuffix}`} tabIndex={-1}>{kind.label}</h3>
          {kind.value === 'experience' && <p className="hint">Owner-supplied closed dates cover {profile.experience_coverage.minimum_days}–{profile.experience_coverage.maximum_days} calendar days, with overlaps counted once. This is a conservative date range, not verified employment or a qualification. {profile.experience_coverage.undated_or_open_entries} open or undated entries are excluded; no present date is assumed.</p>}
          {kind.value === 'writing_fact' && <p className="hint">Ordinary model input for writing, not a private note. {applicationId ? 'Used only for this selected application, alongside personal writing facts.' : 'Reusable across applications.'} Up to 50 saved rows per scope, 1000 characters each. Blank drafts are not useful and are never model facts. Nonblank facts require a real supporting source and excerpt.</p>}
          {orderedKinds[kind.value] && <div className="actions"><p>Saved order: {kind.value === 'publication' ? 'manual' : profile.current_revision.snapshot.ordering_modes?.[kind.value as 'experience' | 'project' | 'education'] ?? 'retained'}</p>
            {kind.value !== 'publication' && <><button className="secondary" disabled={locked || dirty} onClick={() => { void mutate(`/profile/sections/${kind.value}/order`, 'POST', { revision_ids: entries.map(item => item.revision.id), mode: 'date' }); }}>Reset {kind.label.toLowerCase()} to newest start date</button>
            <button className="secondary" disabled={locked || dirty} onClick={() => { void mutate(`/profile/sections/${kind.value}/order`, 'POST', { revision_ids: entries.map(item => item.revision.id), mode: 'manual' }); }}>Keep {kind.label.toLowerCase()} in manual order</button></>}
          </div>}
          {entries.length === 0 ? <p className="hint">No saved {kind.label.toLowerCase()}.</p> : <ol>{entries.map((item, index) => <li key={item.id}><ClaimWords claim={item} />
            <div className="actions"><button className="secondary" disabled={locked || dirty} onClick={() => editClaim(item)}>Edit {kind.label.toLowerCase()} entry {index + 1}</button>
              {kind.value !== 'writing_fact' && <><button className="secondary" disabled={locked || dirty || index === 0} onClick={() => move(item, entries[index - 1])}>Move {kind.label.toLowerCase()} entry {index + 1} up</button>
              <button className="secondary" disabled={locked || dirty || index === entries.length - 1} onClick={() => move(item, entries[index + 1])}>Move {kind.label.toLowerCase()} entry {index + 1} down</button></>}
              <button className="secondary" disabled={locked || dirty} onClick={() => setArchive({ kind: 'claim', id: item.id, text: item.rendering })}>Archive {kind.label.toLowerCase()} entry {index + 1}</button></div>
            <ClaimUsedIn key={item.revision.id} api={api} claimId={item.id} label={`${kind.label.toLowerCase()} entry ${index + 1}`} />
            <InterviewPreparation key={`${profile.version}:${profile.current_revision.id}:${item.revision.id}`} claim={item} profile={profile} label={`${kind.label.toLowerCase()} entry ${index + 1}`} disabled={locked || dirty} />
          </li>)}</ol>}
          <button className="secondary" disabled={locked || dirty || (kind.value === 'writing_fact' ? entries.length >= 50 : profile.evidence.length === 0)} onClick={() => { setError(''); setDateErrors({}); setClaim({ kind: kind.value, payload: kind.value === 'writing_fact' ? { text: '', application_id: applicationId ?? null } : { text: '' }, structured: structuredKinds.has(kind.value) ? { ...emptyStructured } : null, legacyText: '', evidence_links: [], pinnedEvidence: [] }); }}>Add {kind.label.toLowerCase()} entry</button>
        </section>;
      })}
      {profile.evidence.length === 0 && section !== 'sources' && section !== 'history' && <p className="hint">Choose Sources and add a source or explicit owner attestation before saving nonblank entries.</p>}
      {claim && <form onSubmit={submitClaim}><fieldset disabled={locked}><legend>{claim.id ? 'Edit saved entry' : 'New entry'}</legend>
        <p>Kind: {visibleKinds.find(kind => kind.value === claim.kind)?.label}. Entry kind and writing scope cannot change after creation.</p>
        {claim.structured ? <fieldset><legend>Structured claim</legend>
          {claim.legacyText && <p className="hint">Needs attention. Saved free-text statement: “{claim.legacyText}”. Saving stores the structured fields below instead of that sentence.</p>}
          {vocabulary ? <label>Ownership verb<select required value={claim.structured.verb} onChange={event => structuredField('verb', event.target.value)}>{vocabulary.verbs.map((verb, index) => <option key={verb.key} value={verb.key}>{index + 1}. {verb.label}</option>)}</select></label> : vocabularyError ? <div>
            <p className="error" role="alert">Could not load the ownership vocabulary: {vocabularyError}</p>
            <button type="button" className="secondary" onClick={() => { setVocabularyError(''); setVocabularyAttempt(value => value + 1); }}>Retry ownership vocabulary</button>
          </div> : <p>Loading the ownership vocabulary…</p>}
          <p className="hint">Verbs run from strongest to weakest ownership. Choose the one your evidence supports.</p>
          <label>Subject<input ref={subjectInput} required maxLength={300} value={claim.structured.subject} onChange={event => structuredField('subject', event.target.value)} /></label>
          <label>Scope (optional)<input maxLength={200} value={claim.structured.scope} onChange={event => structuredField('scope', event.target.value)} /></label>
          <label>Metric value (optional)<input inputMode="decimal" pattern="[0-9]{1,12}([.][0-9]{1,4})?" title="Enter only the number, for example 40 or 2.5. Choose the unit separately." maxLength={17} value={claim.structured.value} onChange={event => structuredField('value', event.target.value)} /></label>
          {vocabulary && claim.structured.value && <>
            <label>Metric unit<select value={claim.structured.unit} onChange={event => structuredField('unit', event.target.value)}>{vocabulary.units.map(unit => <option key={unit} value={unit}>{unit}</option>)}</select></label>
            <label>Metric magnitude<select value={claim.structured.magnitude} onChange={event => structuredField('magnitude', event.target.value)}><option value="">None</option>{vocabulary.magnitudes.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
            <label>Metric change<select value={claim.structured.change} onChange={event => structuredField('change', event.target.value)}><option value="">None</option>{vocabulary.changes.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
            <label>Metric rate<select value={claim.structured.per} onChange={event => structuredField('per', event.target.value)}><option value="">None</option>{vocabulary.rates.map(value => <option key={value} value={value}>per {value}</option>)}</select></label>
            <label>Rate wording<select value={claim.structured.rate_wording} onChange={event => structuredField('rate_wording', event.target.value as StructuredDraft['rate_wording'])}><option value="">Per (default)</option>{vocabulary.rate_wordings.map(value => <option key={value} value={value} disabled={!claim.structured?.per || (value === 'annual' && claim.structured.per !== 'year')}>{rateWordingLabels[value]}</option>)}</select></label>
            <label>Metric measure (optional)<input maxLength={200} value={claim.structured.measure} onChange={event => structuredField('measure', event.target.value)} /></label>
          </>}
          <DateField id={`period_start${idSuffix}`} label="Period start (optional)" formats={periodFormats} required={claim.structured.end !== ''} value={claim.structured.start} error={dateErrors.period_start} onChange={value => structuredField('start', value)} />
          <DateField id={`period_end${idSuffix}`} label="Period end (optional)" formats={periodFormats} required={claim.structured.start !== ''} value={claim.structured.end} error={dateErrors.period_end} onChange={value => structuredField('end', value)} />
          <p className="hint">A period needs both a start and an end.</p>
          {vocabulary && (claim.structured.start || claim.structured.end) && <>
            <label>Period wording<select value={claim.structured.style} onChange={event => structuredField('style', event.target.value as StructuredDraft['style'])}><option value="">Parenthetical (default)</option>{vocabulary.period_styles.map(value => <option key={value} value={value} disabled={value === 'in_year' && (!structuredDraft || !isSingleYear(structuredDraft))}>{periodStyleLabels[value]}</option>)}</select></label>
            <label>Period separator<select value={claim.structured.separator} onChange={event => structuredField('separator', event.target.value as StructuredDraft['separator'])}><option value="">En dash (default)</option>{vocabulary.period_separators.map(value => <option key={value} value={value}>{periodSeparatorLabels[value]}</option>)}</select></label>
            <p className="hint">In year wording needs the same year-only date at both bounds. Separators apply when a range is rendered.</p>
          </>}
          {wordingError && <p className="error" role="alert">{wordingError}</p>}
          <p className="hint">The source excerpt must contain the complete rendered sentence as written.</p>
          <h4>Rendering (English)</h4><output aria-live="polite" aria-label="Claim rendering">{rendering ?? (renderingError ? 'Preview unavailable.' : periodPending ? `To preview the rendering, enter both period dates as ${periodFormats}, with the end no earlier than the start.` : 'Complete the structured fields to preview the rendering.')}</output>
          {renderingError && <p className="error" role="alert">Could not preview the claim: {renderingError}</p>}
        </fieldset> : <label>{claim.kind === 'publication' ? 'Plain citation' : 'Entry statement'}<textarea ref={claimInput} required={claim.kind !== 'writing_fact'} maxLength={claim.kind === 'writing_fact' ? 1000 : claim.kind === 'publication' ? 3000 : 4000} value={claim.payload.text} onChange={event => payloadField('text', event.target.value)} /></label>}
        {claim.kind === 'publication' && <>
          <label>Citation emphasis (optional)<textarea maxLength={3000} value={claim.payload.citation_markup ?? ''} onChange={event => payloadField('citation_markup', event.target.value)} /></label>
          <p className="hint">Use **bold** or *italic* only; backslash escapes a literal asterisk. The plain text must exactly match Plain citation. HTML and Markdown links are not interpreted.</p>
          <label>Citation link or DOI (optional)<input maxLength={500} value={claim.payload.citation_url ?? ''} onChange={event => payloadField('citation_url', event.target.value)} /></label>
          <label className="check"><input type="checkbox" checked={claim.payload.include_in_resume !== false} onChange={event => setClaim({ ...claim, payload: { ...claim.payload, include_in_resume: event.target.checked } })} />Include this publication in my résumé</label>
        </>}
        {claim.kind !== 'writing_fact' && claim.kind !== 'publication' && <><label>Organization<input maxLength={200} value={claim.payload.organization ?? ''} onChange={event => payloadField('organization', event.target.value)} /></label>
        <label>Role or qualification<input maxLength={200} value={claim.payload.role ?? ''} onChange={event => payloadField('role', event.target.value)} /></label>
        <p className="hint">Dates accept YYYY, YYYY-MM or YYYY-MM-DD. Omit unknown dates; precision is never invented. Impossible or definitely reversed intervals are rejected.</p>
        <DateField id={`start_date${idSuffix}`} label="Start date" formats={dateFormats} value={claim.payload.start_date ?? ''} error={dateErrors.start_date} onChange={value => payloadField('start_date', value)} />
        <DateField id={`end_date${idSuffix}`} label="End date" formats={dateFormats} value={claim.payload.end_date ?? ''} error={dateErrors.end_date} onChange={value => payloadField('end_date', value)} />
        <label>Proficiency or level<input maxLength={120} value={claim.payload.proficiency ?? ''} onChange={event => payloadField('proficiency', event.target.value)} /></label>
        <p className="hint">Include the scale in your owner assertion, for example “CEFR B2” or “intermediate on my own beginner/intermediate/advanced scale”. A language name alone is not proof of a required level.</p>
        {claim.kind === 'project' && <label>Project reference URL (optional)<input type="url" maxLength={2048} value={claim.payload.project_url ?? ''} onChange={event => payloadField('project_url', event.target.value)} /><span className="hint">HTTP or HTTPS syntax only. The target is not fetched, crawled or independently verified.</span></label>}
        </>}
        <h4>Pinned evidence links</h4><p className="hint">Select at least one exact supporting source revision for nonblank entries. Updating a source later never silently updates an existing entry.</p>
        {claim.evidence_links.map((link, index) => <fieldset key={index}><legend>Source link {index + 1}</legend>
          <label>Evidence revision {index + 1}<select required value={link.evidence_revision_id} onChange={event => changeLink(index, { evidence_revision_id: event.target.value })}><option value="">Choose a saved source</option>{Array.from(sources.values()).map(source => <option key={source.id} value={source.id}>{source.payload.source} · revision {source.revision_no} · {source.payload.text.slice(0, 100)} · {source.id}</option>)}</select></label>
          {sources.get(link.evidence_revision_id) && <blockquote><EvidenceProvenanceSummary provenance={sources.get(link.evidence_revision_id)!.provenance} />{sources.get(link.evidence_revision_id)?.payload.text}</blockquote>}
          <label>Support type {index + 1}<select value={link.support_kind} onChange={event => changeLink(index, { support_kind: event.target.value as EvidenceLink['support_kind'] })}><option value="direct">Direct source (owner supplied)</option><option value="user_asserted">Owner attestation (unverified)</option><option value="context">Context only</option></select></label>
          <label>Source excerpt {index + 1}<textarea required maxLength={4000} value={link.excerpt} onChange={event => changeLink(index, { excerpt: event.target.value })} /></label>
          <button type="button" className="secondary" onClick={() => setClaim({ ...claim, evidence_links: claim.evidence_links.filter((_, position) => position !== index) })}>Remove source link {index + 1}</button>
        </fieldset>)}
        <button type="button" className="secondary" disabled={claim.evidence_links.length >= 16} onClick={() => setClaim({ ...claim, evidence_links: [...claim.evidence_links, { evidence_revision_id: '', support_kind: 'user_asserted', excerpt: '' }] })}>Add evidence link</button>
        <div className="actions"><button disabled={(claim.evidence_links.length === 0 && (claim.kind !== 'writing_fact' || !!claim.payload.text.trim())) || (!!claim.structured && (!vocabulary || !!wordingError))}>Save entry revision</button><button type="button" className="secondary" onClick={() => { setClaim(null); setComparison(null); setError(''); }}>Discard entry changes</button></div>
      </fieldset></form>}
      {archive && <div className="comparison"><h3>Confirm archive</h3><p>{archive.text}</p><p>This removes the {archive.kind} from the active profile. Historical revisions and their source links remain readable. Undo entry archive restores just that entry while keeping later additions; whole-profile history restore is separate.</p>
        <button disabled={locked} onClick={() => { void mutate(`/${archive.kind === 'claim' ? 'claims' : 'evidence'}/${encodeURIComponent(archive.id)}`, 'DELETE'); }}>Confirm archive</button><button className="secondary" disabled={locked} onClick={() => setArchive(null)}>Keep active record</button>
      </div>}
    </section>
    <section className="panel" hidden={section !== 'sources'} aria-labelledby={`profile-evidence-title${idSuffix}`}><h2 id={`profile-evidence-title${idSuffix}`}>Sources and owner attestations</h2>
      <p>Versioned source text and explicit owner attestations are not external verification. Archiving removes a source from the active editor, not from immutable historical links.</p>
      {profile.evidence.length === 0 ? <p>No saved sources.</p> : <ul>{profile.evidence.map((item, index) => <li key={item.id}><h3>{item.revision.payload.source}</h3><EvidenceProvenanceSummary provenance={item.revision.provenance} /><p>{item.revision.payload.text}</p>
        <small>Revision {item.revision.revision_no} · {item.revision.id} · {item.revision.created_at} · owner {item.revision.author_owner_id}</small>
        <div className="actions"><button className="secondary" disabled={locked || dirty} onClick={() => editEvidence(item)}>Edit source {index + 1}</button><button className="secondary" disabled={locked || dirty} onClick={() => setArchive({ kind: 'evidence', id: item.id, text: item.revision.payload.text })}>Archive source {index + 1}</button></div>
        <button className="secondary" disabled={locked || dirty} onClick={() => { setError(''); setNotice(''); setClassification({ id: item.id, privacy_class: item.revision.provenance.privacy_class, employer_owned: item.revision.provenance.employer_owned }); }}>Change classification {index + 1}</button>
      </li>)}</ul>}
      <button className="secondary" disabled={locked || dirty} onClick={() => { setError(''); setEvidence({ text: '', source: '', attestation: false, source_type: '', privacy_class: '', employer_owned: false }); }}>Add source or owner attestation</button>
      {evidence && <form onSubmit={submitEvidence}><fieldset disabled={locked}><legend>{evidence.id ? 'Edit saved source' : 'New source'}</legend>
        <label>Source text<textarea ref={evidenceInput} required maxLength={8000} value={evidence.text} onChange={event => setEvidence({ ...evidence, text: event.target.value })} /></label>
        <label className="check"><input type="checkbox" checked={evidence.attestation} onChange={event => setEvidence({ ...evidence, attestation: event.target.checked })} />This is my explicit owner attestation, not independent verification</label>
        <label>Source reference<input required={!evidence.attestation} disabled={evidence.attestation} maxLength={500} value={evidence.attestation ? 'Owner attestation' : evidence.source} onChange={event => setEvidence({ ...evidence, source: event.target.value })} /></label>
        <label>Source type<select required value={evidence.source_type} onChange={event => setEvidence({ ...evidence, source_type: event.target.value as EvidenceSourceType | '' })}><option value="">Choose a source type</option>{Object.entries(evidenceSourceTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        {!evidence.id && <><label>Privacy class<select required aria-describedby={`evidence-privacy-hint${idSuffix}`} value={evidence.privacy_class} onChange={event => setEvidence({ ...evidence, privacy_class: event.target.value as EvidencePrivacyClass | '' })}><option value="">Choose a privacy class</option>{Object.entries(evidencePrivacyClasses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="check"><input type="checkbox" aria-describedby={`evidence-privacy-hint${idSuffix}`} checked={evidence.employer_owned} onChange={event => setEvidence({ ...evidence, employer_owned: event.target.checked })} />My employer owns this content</label>
        <p className="hint" id={`evidence-privacy-hint${idSuffix}`}>Confidential or employer-owned source text is never sent to a model. Entries citing it are still sent as their own text and are checked locally against the full source.</p></>}
        {evidence.id && <p className="hint">Saving content or source type creates a new source revision without changing classification. Re-pin entries to that exact new revision before generating. Use Change classification separately to keep existing claim pins valid.</p>}
        <div className="actions"><button>Save source revision</button><button type="button" className="secondary" onClick={() => { setEvidence(null); setComparison(null); setError(''); }}>Discard source changes</button></div>
      </fieldset></form>}
      {classification && <form onSubmit={event => { event.preventDefault(); void mutate(`/evidence/${encodeURIComponent(classification.id)}/classification`, 'PUT', { privacy_class: classification.privacy_class, employer_owned: classification.employer_owned }); }}><fieldset disabled={locked}><legend>Change source classification</legend>
        <p className="hint" id={`evidence-classification-hint${idSuffix}`}>Reclassification takes effect immediately across all source revisions, including existing claim links and restored profiles. No re-save or re-pin is needed. Confidential or employer-owned evidence content is withheld from models; the claim text is still sent and checked locally against the full source.</p>
        <label>Privacy class<select required aria-describedby={`evidence-classification-hint${idSuffix}`} value={classification.privacy_class} onChange={event => setClassification({ ...classification, privacy_class: event.target.value as EvidencePrivacyClass })}>{Object.entries(evidencePrivacyClasses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="check"><input type="checkbox" aria-describedby={`evidence-classification-hint${idSuffix}`} checked={classification.employer_owned} onChange={event => setClassification({ ...classification, employer_owned: event.target.checked })} />My employer owns this content</label>
        <div className="actions"><button>Save source classification</button><button type="button" className="secondary" onClick={() => { setClassification(null); setError(''); }}>Discard classification changes</button></div>
      </fieldset></form>}
      {!applicationId && <EvidenceCapture key={profile.id} api={api} profile={profile} active={section === 'sources'} disabled={disabled || entryBusy || localDirty} onProfileChange={onProfile} onDirtyChange={setCaptureDirty} onBusyChange={setCaptureBusy} />}
    </section>
    {!applicationId && <section className="panel" hidden={section !== 'history'} aria-labelledby="profile-history-title"><h2 id="profile-history-title">Immutable profile history</h2>
      <p>Preview exact saved statements, evidence and owner authorship. Restore appends a new revision; it never overwrites history or existing documents.</p>
      <button className="secondary" disabled={locked} onClick={() => { void loadHistory(); }}>Load profile history</button>
      {history && <><ol>{history.map(item => <li key={item.id}><button className="secondary" disabled={locked} onClick={() => { void read(async () => { setPreview(await api.request<ProfileRevision>(`/profile/revisions/${encodeURIComponent(item.id)}`)); setRestoreConfirmed(false); }); }}>Preview profile revision {item.revision_no}</button><p>{item.reason} · {item.created_at} · owner {item.author_owner_id}</p></li>)}</ol>
        {cursor !== null && <button className="secondary" disabled={locked} onClick={() => { void loadHistory(cursor); }}>Load earlier profile revisions</button>}</>}
      {preview && <article className="comparison"><h3>Historical profile revision {preview.revision_no}</h3><p>{preview.snapshot.display_name} · {preview.snapshot.headline}</p>
        <p className="profile-description-preview">Description: {preview.snapshot.description || 'Not supplied'}</p>
        <p>{preview.created_at} · {preview.reason} · owner {preview.author_owner_id}</p><small>Revision {preview.id} · SHA-256 {preview.content_sha256}</small>
        {preview.claims.map(item => <section key={item.id}><h4>{item.kind}</h4><ClaimWords claim={item} /></section>)}
        <h4>Exact saved source state</h4>{preview.evidence.map(item => <blockquote key={item.id}><p>{item.revision.payload.source}</p><EvidenceProvenanceSummary provenance={item.revision.provenance} /><p>{item.revision.payload.text}</p><small>{item.revision.id} · {item.revision.created_at} · owner {item.revision.author_owner_id} · SHA-256 {item.revision.content_sha256}</small></blockquote>)}
        {dirty && <p className="hint">Save or discard the open editor before restoring history.</p>}
        <label className="check"><input type="checkbox" disabled={locked || dirty} checked={restoreConfirmed} onChange={event => setRestoreConfirmed(event.target.checked)} />Restore this exact saved profile and source state as a new revision; retain displaced history</label>
        <button disabled={locked || dirty || !restoreConfirmed} onClick={() => { void mutate('/profile/restore', 'POST', { revision_id: preview.id }); }}>Restore as new profile revision</button>
      </article>}
    </section>}
  </>;
}

export function ApplicationWritingFacts({ api, applicationId, disabled, onProfile, onDirtyChange, onBusyChange }: {
  api: Api; applicationId: string; disabled: boolean; onProfile: (value: Profile) => void;
  onDirtyChange: (value: boolean) => void; onBusyChange: (value: boolean) => void;
}) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  async function load() {
    controller.current?.abort(); const pending = new AbortController(); controller.current = pending;
    setLoading(true); onBusyChange(true); setError('');
    try {
      const value = await api.getProfile(applicationId, pending.signal);
      if (!pending.signal.aborted) setProfile(value);
    } catch (failure) { if (!pending.signal.aborted) setError(errorText(failure)); }
    finally { if (!pending.signal.aborted) { setLoading(false); onBusyChange(false); } }
  }
  return <section aria-label="Selected application writing facts">
    {!profile && <button className="secondary" disabled={disabled || loading} onClick={() => { void load(); }}>Load writing facts for this application</button>}
    {error && <p className="error" role="alert">{error}</p>}
    {profile && <ProfileEntries api={api} profile={profile} applicationId={applicationId} disabled={disabled} onDirtyChange={onDirtyChange} onBusyChange={onBusyChange}
      onProfile={value => {
        setProfile(value);
        onProfile({ ...value, current_revision: { ...value.current_revision, claims: value.current_revision.claims.filter(item => item.kind !== 'writing_fact' || !literalClaimPayload(item).application_id) } });
      }} />}
  </section>;
}
