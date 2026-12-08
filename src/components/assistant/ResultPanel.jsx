import { ArrowUpRight, Building2, Clock, LifeBuoy, MapPin, Megaphone, Phone } from 'lucide-react';
import { campusProfile } from '../../data/jnctKnowledge.js';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import Card from '../ui/Card.jsx';
import Eyebrow from '../ui/Eyebrow.jsx';
import { contactText, extractPhone, toText } from '../../lib/format.js';

const ACTION_ICONS = {
  visit_department: MapPin,
  call_office: Phone,
  open_notices: Megaphone,
  raise_ticket: LifeBuoy,
};

function ActionButton({ action, department, question, onNavigate }) {
  const Icon = ACTION_ICONS[action.type] ?? ArrowUpRight;

  switch (action.type) {
    case 'open_notices':
      return (
        <Button icon={Icon} onClick={() => onNavigate('notices')}>
          {action.label}
        </Button>
      );
    case 'raise_ticket':
      return (
        <Button icon={Icon} onClick={() => onNavigate('tickets', { prefill: question })}>
          {action.label}
        </Button>
      );
    case 'call_office': {
      const phone =
        extractPhone(contactText(department?.contact)) ||
        extractPhone(contactText(campusProfile.contacts?.office));
      if (!phone) return null;
      return (
        <Button icon={Icon} href={`tel:${phone.replace(/[^\d+]/g, '')}`}>
          {action.label}
        </Button>
      );
    }
    case 'visit_department': {
      const query = [department?.name, campusProfile.name, campusProfile.address]
        .filter(Boolean)
        .join(', ');
      return (
        <Button
          icon={Icon}
          external
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}
        >
          {action.label}
        </Button>
      );
    }
    default:
      return null;
  }
}

/**
 * @param {{ result: object, question: string, onNavigate: (page: string, params?: object) => void }} props
 */
export default function ResultPanel({ result, question, onNavigate }) {
  const { intent, category, answer, department, steps = [], sources = [], suggestedAction, modelUsed } = result;

  return (
    <Card className="animate-rise space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {intent && <Badge tone="accent">{String(intent).replace(/_/g, ' ')}</Badge>}
          {category && <Badge>{category}</Badge>}
        </div>
        {modelUsed && (
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {modelUsed}
          </span>
        )}
      </div>

      <section>
        <Eyebrow>Answer</Eyebrow>
        <p className="mt-2.5 whitespace-pre-line text-[15px] leading-relaxed text-ink">{answer}</p>
      </section>

      {department && (
        <section className="border-t border-line pt-5">
          <Eyebrow>Department</Eyebrow>
          <div className="mt-3 rounded-lg border border-line bg-canvas p-4">
            <div className="flex items-center gap-2.5">
              <Building2 size={18} strokeWidth={1.5} className="text-accent" />
              <h3 className="font-display text-sm font-bold uppercase tracking-wide">
                {department.name}
              </h3>
            </div>
            <dl className="mt-3 space-y-2 text-sm text-muted">
              {department.location && (
                <div className="flex items-start gap-2.5">
                  <MapPin size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
                  <dd>{department.location}</dd>
                </div>
              )}
              {department.officeHours && (
                <div className="flex items-start gap-2.5">
                  <Clock size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
                  <dd>{department.officeHours}</dd>
                </div>
              )}
              {department.contact && (
                <div className="flex items-start gap-2.5">
                  <Phone size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
                  <dd>{contactText(department.contact)}</dd>
                </div>
              )}
            </dl>
          </div>
        </section>
      )}

      {steps.length > 0 && (
        <section className="border-t border-line pt-5">
          <Eyebrow>Steps</Eyebrow>
          <ol className="mt-3 space-y-3">
            {steps.map((step, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed">
                <span className="mt-0.5 font-mono text-[11px] font-medium text-accent">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span>{toText(step)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {sources.length > 0 && (
        <section className="border-t border-line pt-5">
          <Eyebrow>Sources</Eyebrow>
          <ul className="mt-3 flex flex-wrap gap-2">
            {sources.map((source, i) => (
              <li key={i}>
                <Badge>{toText(source)}</Badge>
              </li>
            ))}
          </ul>
        </section>
      )}

      {suggestedAction && (
        <section className="border-t border-line pt-5">
          <ActionButton
            action={suggestedAction}
            department={department}
            question={question}
            onNavigate={onNavigate}
          />
        </section>
      )}
    </Card>
  );
}
