import { useEffect, useMemo, useState } from 'react';
import katex from 'katex';
import { BookOpen, Search, X } from 'lucide-react';
import { DEFAULT_COURSE, type CourseName } from '../types';

interface FormulaModalProps {
  open: boolean;
  onClose: () => void;
  course?: CourseName;
}

interface FormulaItem {
  name: string;
  formulas: string[];
  note?: string;
}

interface FormulaSection {
  id: string;
  title: string;
  shortTitle: string;
  course: 'Fysik 1b' | 'Fysik 2' | 'Gemensamt';
  items: FormulaItem[];
}

const FORMULA_SECTIONS: FormulaSection[] = [
  // ==========================================================================
  // FYSIK 1b
  // ==========================================================================
  {
    id: 'fy1-rorelse-krafter',
    title: 'Rörelse och krafter',
    shortTitle: 'Rörelse & krafter',
    course: 'Fysik 1b',
    items: [
      {
        name: 'Medelhastighet & likformig rörelse',
        formulas: ['v = \\frac{\\Delta s}{\\Delta t}', 's = s_0 + vt'],
      },
      {
        name: 'Likformigt accelererad rörelse',
        formulas: [
          'v = v_0 + at',
          's = v_0 t + \\frac{at^2}{2}',
          'v^2 - v_0^2 = 2as',
        ],
      },
      {
        name: 'Newtons andra lag',
        formulas: ['F_{\\text{res}} = ma'],
      },
      {
        name: 'Tyngdkraft & friktionskraft',
        formulas: ['F_g = mg', 'F_\\mu = \\mu F_N'],
        note: 'g ≈ 9,82 m/s²',
      },
      {
        name: 'Hookes lag (fjäderkraft)',
        formulas: ['F = kx'],
        note: 'k = fjäderkonstant (N/m)',
      },
      {
        name: 'Densitet, tryck & vätsketryck',
        formulas: [
          '\\rho = \\frac{m}{V}',
          'p = \\frac{F}{A}',
          'p = p_0 + \\rho g h',
        ],
      },
      {
        name: 'Arkimedes princip (lyftkraft)',
        formulas: ['F_L = \\rho_{\\text{vätska}} V_{\\text{undanträngd}} g'],
      },
      {
        name: 'Rörelsemängd & impuls',
        formulas: ['p = mv', 'I = F\\Delta t = \\Delta p = mv - mv_0'],
      },
    ],
  },
  {
    id: 'fy1-energi',
    title: 'Energi och energiresurser',
    shortTitle: 'Energi',
    course: 'Fysik 1b',
    items: [
      {
        name: 'Mekaniskt arbete',
        formulas: ['W = F s \\cos\\alpha'],
      },
      {
        name: 'Kinetisk energi (rörelseenergi)',
        formulas: ['E_k = \\frac{mv^2}{2}'],
      },
      {
        name: 'Potentiell energi (lägesenergi)',
        formulas: ['E_p = mgh'],
      },
      {
        name: 'Elastisk fjäderenergi',
        formulas: ['E_{\\text{fjäder}} = \\frac{kx^2}{2}'],
      },
      {
        name: 'Effekt & verkningsgrad',
        formulas: [
          'P = \\frac{W}{t} = \\frac{\\Delta E}{t} = Fv',
          '\\eta = \\frac{E_{\\text{nyttig}}}{E_{\\text{tillförd}}} = \\frac{P_{\\text{nyttig}}}{P_{\\text{tillförd}}}',
        ],
      },
    ],
  },
  {
    id: 'fy1-termodynamik',
    title: 'Termodynamik',
    shortTitle: 'Termodynamik',
    course: 'Fysik 1b',
    items: [
      {
        name: 'Temperaturomvandling',
        formulas: ['T\\text{ (K)} = t\\text{ (}^\\circ\\text{C)} + 273{,}15'],
      },
      {
        name: 'Värmeenergi & värmekapacitet',
        formulas: ['Q = c m \\Delta T'],
        note: 'Vatten: c ≈ 4,18 kJ/(kg·K)',
      },
      {
        name: 'Smält- & ångbildningsenergi',
        formulas: ['Q = l_s m', 'Q = l_{\\text{å}} m'],
        note: 'Vatten: l_s ≈ 334 kJ/kg, l_å ≈ 2260 kJ/kg',
      },
      {
        name: 'Termodynamikens 1:a huvudsats',
        formulas: ['\\Delta U = Q + W'],
      },
      {
        name: 'Ideala gaslagen',
        formulas: [
          'pV = nRT',
          '\\frac{p_1 V_1}{T_1} = \\frac{p_2 V_2}{T_2}',
        ],
      },
    ],
  },
  {
    id: 'fy1-el-magnetism',
    title: 'Elektricitet och magnetism',
    shortTitle: 'El & magnetism',
    course: 'Fysik 1b',
    items: [
      {
        name: 'Elektrisk laddning & ström',
        formulas: ['Q = N e', 'I = \\frac{Q}{t}'],
      },
      {
        name: 'Spänning & homogent elektriskt fält',
        formulas: ['U = \\frac{W}{Q}', 'E = \\frac{F}{Q} = \\frac{U}{d}'],
      },
      {
        name: 'Coulombs lag',
        formulas: ['F = k \\frac{|Q_1 Q_2|}{r^2}'],
      },
      {
        name: 'Ohms lag & resistivitet',
        formulas: ['U = RI', 'R = \\rho \\frac{l}{A}'],
      },
      {
        name: 'Seriekoppling',
        formulas: [
          'R_{\\text{tot}} = R_1 + R_2 + \\dots',
          'U = U_1 + U_2 + \\dots',
        ],
      },
      {
        name: 'Parallellkoppling',
        formulas: [
          '\\frac{1}{R_{\\text{tot}}} = \\frac{1}{R_1} + \\frac{1}{R_2} + \\dots',
          'I = I_1 + I_2 + \\dots',
        ],
      },
      {
        name: 'Elektrisk effekt & energi',
        formulas: [
          'P = UI = RI^2 = \\frac{U^2}{R}',
          'E = Pt = UIt',
        ],
      },
      {
        name: 'Polspänning & inre resistans',
        formulas: ['U = \\mathcal{E} - R_i I'],
      },
    ],
  },
  {
    id: 'fy1-atom-karnfysik',
    title: 'Atom- och kärnfysik',
    shortTitle: 'Atom & kärnfysik',
    course: 'Fysik 1b',
    items: [
      {
        name: 'Fotonens energi & spektrallinjer',
        formulas: [
          'E = hf = \\frac{hc}{\\lambda}',
          '\\Delta E = E_2 - E_1 = hf',
        ],
      },
      {
        name: 'Radioaktivt sönderfall & halveringstid',
        formulas: [
          'N = N_0 \\left(\\frac{1}{2}\\right)^{t/T_{1/2}}',
          'A = \\lambda N',
          '\\lambda = \\frac{\\ln 2}{T_{1/2}}',
        ],
      },
      {
        name: 'Massdefekt & kärnenergi',
        formulas: ['\\Delta E = \\Delta m \\cdot c^2'],
        note: '1 u ≈ 931,5 MeV/c²',
      },
      {
        name: 'Absorberad & ekvivalent stråldos',
        formulas: [
          'D = \\frac{E}{m}\\text{ (Gy)}',
          'H = w_R \\cdot D\\text{ (Sv)}',
        ],
      },
    ],
  },

  // ==========================================================================
  // FYSIK 2
  // ==========================================================================
  {
    id: 'fy2-rorelse-2d',
    title: 'Rörelse och krafter i två dimensioner',
    shortTitle: 'Rörelse i 2D',
    course: 'Fysik 2',
    items: [
      {
        name: 'Kaströrelse',
        formulas: [
          'v_{0x} = v_0\\cos\\alpha',
          'v_{0y} = v_0\\sin\\alpha',
          'x = v_{0x}t',
          'y = v_{0y}t - \\frac{gt^2}{2}',
        ],
      },
      {
        name: 'Cirkulär centralrörelse',
        formulas: [
          'v = \\frac{2\\pi r}{T} = \\omega r',
          'a_c = \\frac{v^2}{r} = \\frac{4\\pi^2 r}{T^2}',
          'F_c = \\frac{mv^2}{r}',
        ],
      },
      {
        name: 'Vridmoment & statisk jämvikt',
        formulas: [
          'M = F \\cdot l_\\perp',
          '\\sum M_{\\text{med}} = \\sum M_{\\text{mot}}',
        ],
      },
      {
        name: 'Newtons gravitationslag',
        formulas: ['F = G\\frac{m_1 m_2}{r^2}', 'g = G\\frac{M}{r^2}'],
      },
      {
        name: 'Satellitrörelse & Keplers 3:e lag',
        formulas: [
          'v = \\sqrt{\\frac{GM}{r}}',
          'T^2 = \\frac{4\\pi^2}{GM} r^3',
        ],
      },
    ],
  },
  {
    id: 'fy2-svangningar-vagor',
    title: 'Svängningar och vågor',
    shortTitle: 'Svängningar & vågor',
    course: 'Fysik 2',
    items: [
      {
        name: 'Harmonisk svängning',
        formulas: [
          'T = 2\\pi\\sqrt{\\frac{m}{k}}',
          'T = 2\\pi\\sqrt{\\frac{l}{g}}',
          'f = \\frac{1}{T}',
        ],
      },
      {
        name: 'Läge, hastighet & acceleration',
        formulas: [
          'y(t) = A\\sin(\\omega t)',
          'v_{\\max} = A\\omega',
          'a_{\\max} = A\\omega^2',
        ],
      },
      {
        name: 'Våghastighet',
        formulas: ['v = f\\lambda'],
      },
      {
        name: 'Brytningslagen (Snells lag)',
        formulas: [
          '\\frac{\\sin\\alpha_1}{\\sin\\alpha_2} = \\frac{v_1}{v_2} = \\frac{n_2}{n_1}',
          'n = \\frac{c}{v}',
        ],
      },
      {
        name: 'Interferens & optiskt gitter',
        formulas: [
          '\\Delta s = k\\lambda\\text{ (max)}',
          '\\Delta s = (k + \\tfrac{1}{2})\\lambda\\text{ (min)}',
          'd\\sin\\alpha_k = k\\lambda',
        ],
      },
      {
        name: 'Stående våg',
        formulas: ['L = n\\frac{\\lambda_n}{2}', 'f_n = n\\frac{v}{2L}'],
      },
    ],
  },
  {
    id: 'fy2-elektromagnetism',
    title: 'Elektromagnetism och induktion',
    shortTitle: 'Elektromagnetism',
    course: 'Fysik 2',
    items: [
      {
        name: 'Magnetisk flödestäthet',
        formulas: ['B = k\\frac{I}{r}', 'B = \\mu_0 \\frac{NI}{l}'],
        note: 'k = 2,0 · 10⁻⁷ Tm/A',
      },
      {
        name: 'Magnetisk kraft på ledare',
        formulas: ['F = B I l \\sin\\alpha'],
      },
      {
        name: 'Lorentzkraft på laddad partikel',
        formulas: ['F = Q v B \\sin\\alpha', 'r = \\frac{mv}{QB}'],
      },
      {
        name: 'Magnetiskt flöde & induktion',
        formulas: [
          '\\Phi = B A \\cos\\alpha',
          'e = -N\\frac{\\Delta \\Phi}{\\Delta t}',
          'e = B l v',
        ],
      },
      {
        name: 'Växelström & ideal transformator',
        formulas: [
          'U_{\\text{eff}} = \\frac{\\hat{u}}{\\sqrt{2}}',
          'I_{\\text{eff}} = \\frac{\\hat{i}}{\\sqrt{2}}',
          '\\frac{U_1}{U_2} = \\frac{N_1}{N_2} = \\frac{I_2}{I_1}',
        ],
      },
    ],
  },
  {
    id: 'fy2-kvant-relativitet',
    title: 'Kvantfysik och relativitet',
    shortTitle: 'Kvant & relativitet',
    course: 'Fysik 2',
    items: [
      {
        name: 'Fotoelektrisk effekt',
        formulas: [
          'hf = W_u + E_{k,\\max}',
          'W_u = hf_0',
          'E_{k,\\max} = eU_s',
        ],
      },
      {
        name: 'Fotonrörelsemängd & de Broglie',
        formulas: ['p = \\frac{h}{\\lambda}', '\\lambda = \\frac{h}{mv}'],
      },
      {
        name: 'Lorentzfaktorn, tidsdilatation & längd',
        formulas: [
          '\\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}}',
          't = \\gamma t_0',
          'l = \\frac{l_0}{\\gamma}',
        ],
      },
      {
        name: 'Relativistisk energi',
        formulas: [
          'E_0 = m_0 c^2',
          'E_{\\text{tot}} = \\gamma m_0 c^2',
          'E_k = (\\gamma - 1)m_0 c^2',
        ],
      },
    ],
  },
  {
    id: 'fy2-astrofysik',
    title: 'Astrofysik och kosmologi',
    shortTitle: 'Astrofysik',
    course: 'Fysik 2',
    items: [
      {
        name: 'Wiens förskjutningslag',
        formulas: ['\\lambda_{\\max} \\cdot T = b'],
        note: 'b ≈ 2,898 · 10⁻³ m·K',
      },
      {
        name: 'Stefan-Boltzmanns lag',
        formulas: ['P = \\sigma A T^4 = 4\\pi R^2 \\sigma T^4'],
        note: 'σ ≈ 5,670 · 10⁻⁸ W/(m²·K⁴)',
      },
      {
        name: 'Strålningsintensitet',
        formulas: ['I = \\frac{P}{4\\pi r^2}'],
      },
      {
        name: 'Rödförskjutning & Hubbles lag',
        formulas: [
          'z = \\frac{\\lambda - \\lambda_0}{\\lambda_0} \\approx \\frac{v}{c}',
          'v = H_0 \\cdot d',
        ],
      },
    ],
  },

  // ==========================================================================
  // KONSTANTER & PREFIX (GEMENSAMT)
  // ==========================================================================
  {
    id: 'konstanter-prefix',
    title: 'Fysikaliska konstanter & SI-prefix',
    shortTitle: 'Konstanter & prefix',
    course: 'Gemensamt',
    items: [
      {
        name: 'Tyngdacceleration & ljushastighet',
        formulas: [
          'g = 9{,}82\\text{ m/s}^2',
          'c = 2{,}998 \\cdot 10^8\\text{ m/s}',
        ],
      },
      {
        name: 'Plancks konstant & elementarladdning',
        formulas: [
          'h = 6{,}626 \\cdot 10^{-34}\\text{ J}\\cdot\\text{s}',
          'e = 1{,}602 \\cdot 10^{-19}\\text{ C}',
        ],
      },
      {
        name: 'Partikelmassor & atommassenhet',
        formulas: [
          'm_e = 9{,}109 \\cdot 10^{-31}\\text{ kg}',
          'm_p = 1{,}673 \\cdot 10^{-27}\\text{ kg}',
          'm_n = 1{,}675 \\cdot 10^{-27}\\text{ kg}',
          '1\\text{ u} = 1{,}661 \\cdot 10^{-27}\\text{ kg}',
        ],
      },
      {
        name: 'Gravitations- & Coulombs konstant',
        formulas: [
          'G = 6{,}674 \\cdot 10^{-11}\\text{ Nm}^2/\\text{kg}^2',
          'k = 8{,}988 \\cdot 10^9\\text{ Nm}^2/\\text{C}^2',
        ],
      },
      {
        name: 'Gaskonstanten, Avogadro & Boltzmann',
        formulas: [
          'R = 8{,}314\\text{ J/(mol}\\cdot\\text{K)}',
          'N_A = 6{,}022 \\cdot 10^{23}\\text{ mol}^{-1}',
          'k_B = 1{,}381 \\cdot 10^{-23}\\text{ J/K}',
        ],
      },
      {
        name: 'Vanliga SI-prefix',
        formulas: [
          '\\text{T }(10^{12})',
          '\\text{G }(10^9)',
          '\\text{M }(10^6)',
          '\\text{k }(10^3)',
          '\\text{m }(10^{-3})',
          '\\mu\\text{ }(10^{-6})',
          '\\text{n }(10^{-9})',
          '\\text{p }(10^{-12})',
          '\\text{f }(10^{-15})',
        ],
      },
    ],
  },
];

function FormulaList({ formulas }: { formulas: string[] }) {
  const renderedItems = useMemo(
    () =>
      formulas.map((latex) =>
        katex.renderToString(latex, {
          displayMode: false,
          throwOnError: false,
        })
      ),
    [formulas]
  );

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm leading-normal text-slate-900">
      {renderedItems.map((html, idx) => (
        <span
          key={idx}
          className="inline-block"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ))}
    </div>
  );
}

export default function FormulaModal({
  open,
  onClose,
  course = DEFAULT_COURSE,
}: FormulaModalProps) {
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'course' | 'all'>('course');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('ALL');

  useEffect(() => {
    setSelectedSectionId('ALL');
  }, [course, scope]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const availableSections = useMemo(() => {
    return FORMULA_SECTIONS.filter((sec) => {
      if (scope === 'course' && !query.trim()) {
        if (course === 'Fysik 1b') {
          return sec.course === 'Fysik 1b' || sec.course === 'Gemensamt';
        }
        return true;
      }
      return true;
    });
  }, [course, query, scope]);

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();

    return availableSections
      .filter((sec) => {
        if (q) return true;
        return selectedSectionId === 'ALL' || sec.id === selectedSectionId;
      })
      .map((sec) => {
        if (!q) return sec;
        const sectionMatches =
          sec.title.toLowerCase().includes(q) ||
          sec.shortTitle.toLowerCase().includes(q);
        if (sectionMatches) return sec;

        const matchingItems = sec.items.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.formulas.some((f) => f.toLowerCase().includes(q)) ||
            (item.note && item.note.toLowerCase().includes(q))
        );
        return { ...sec, items: matchingItems };
      })
      .filter((sec) => sec.items.length > 0);
  }, [availableSections, query, selectedSectionId]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-sm sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="formula-modal-title"
    >
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Topp */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <h2
                id="formula-modal-title"
                className="text-sm font-bold text-slate-900 sm:text-base"
              >
                Formelblad & konstanter · {course}
              </h2>
              <p className="text-[11px] text-slate-500">
                Välj område i flikarna eller sök på storhet, formel eller
                konstant
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            aria-label="Stäng formelblad"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sök & snabbflikar per område */}
        <div className="space-y-2 border-b border-slate-100 bg-slate-50 px-5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Sök formel eller konstant (t.ex. effekt, gitter, Plancks)..."
                autoFocus
                className="w-full rounded-xl border border-slate-300 bg-white py-1.5 pr-8 pl-9 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Rensa sökning"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {course === 'Fysik 1b' && !query.trim() && (
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setScope('course')}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    scope === 'course'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Endast Fysik 1b
                </button>
                <button
                  type="button"
                  onClick={() => setScope('all')}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    scope === 'all'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Visa även Fysik 2
                </button>
              </div>
            )}
          </div>

          {/* Områdesflikar så hela avsnitt kan visas direkt utan scroll */}
          {!query.trim() && (
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setSelectedSectionId('ALL')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  selectedSectionId === 'ALL'
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                Alla områden
              </button>
              {availableSections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setSelectedSectionId(sec.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                    selectedSectionId === sec.id
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {sec.shortTitle}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Formler */}
        <div className="space-y-4 overflow-y-auto px-5 py-3.5">
          {filteredSections.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500">
              Inga formler matchade ”{query}”.
            </div>
          ) : (
            filteredSections.map((section) => (
              <section key={section.id} className="space-y-2">
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-1">
                  <h3 className="text-xs font-bold tracking-wide text-indigo-950 uppercase">
                    {section.title}
                  </h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      section.course === 'Fysik 1b'
                        ? 'bg-indigo-50 text-indigo-700'
                        : section.course === 'Fysik 2'
                          ? 'bg-purple-50 text-purple-700'
                          : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {section.course}
                  </span>
                </div>

                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {section.items.map((item) => (
                    <div
                      key={item.name}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2"
                    >
                      <div className="text-[11px] font-semibold text-slate-600">
                        {item.name}
                      </div>
                      <div className="mt-1">
                        <FormulaList formulas={item.formulas} />
                      </div>
                      {item.note && (
                        <div className="mt-1 text-[10px] text-slate-500">
                          {item.note}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>

        {/* Nederkant */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-2.5">
          <span className="text-[11px] text-slate-500">
            Klicka på ett område ovan för att se alla dess formler utan att
            scrolla
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
          >
            Stäng
          </button>
        </div>
      </div>
    </div>
  );
}