import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export function DashboardHero({ topic, telemetry, markdownContent }) {
  const formatTopicHeading = (rawTopic) => ({
    category: '',
    title: rawTopic
      ? rawTopic.toUpperCase()
      : 'COMMERCIAL FUSION ENERGY REACTOR BENCHMARKS & TIMELINE'
  });

  const { category, title } = formatTopicHeading(topic);

  // Count listed references and content items, not independently verified evidence.
  const resolvedMetrics = React.useMemo(() => {
    let references = 0;
    let figures = 0;
    let risks = 0;

    if (markdownContent) {
      const ledgerMatch = markdownContent.match(
        /#+\s*Verified Source Ledger\b([\s\S]*?)(?=\n#+\s|$)/i
      );

      if (ledgerMatch) {
        const ledgerItems = ledgerMatch[1].match(
          /^\s*(?:[-*•]|\d+[.)])\s+.+$/gm
        );
        references = ledgerItems?.length ?? 0;
      }

      const risksMatch = markdownContent.match(
        /#+\s*Risks & Regulations\b([\s\S]*?)(?=\n#+\s|$)/i
      );

      if (risksMatch) {
        const riskItems = risksMatch[1].match(
          /^\s*(?:[-*•]|\d+[.)])\s+.+$/gm
        );
        risks = riskItems?.length ?? 0;
      }

      const figureMatches = markdownContent.match(
        /\b\d+(?:\.\d+)?%|\$\d+(?:\.\d+)?[BMK]?/g
      );

      figures = figureMatches ? new Set(figureMatches).size : 0;
    }

    return { references, figures, risks };
  }, [markdownContent]);

  const elapsedSec = telemetry?.elapsed_seconds ?? 0;

  const metricCards = [
    {
      label: 'REFERENCES LISTED',
      value: resolvedMetrics.references,
      description: 'Source ledger entries',
      color: 'sky'
    },
    {
      label: 'QUANTITATIVE FIGURES',
      value: resolvedMetrics.figures,
      description: 'Distinct figures mentioned',
      color: 'indigo'
    },
    {
      label: 'RISK ITEMS LISTED',
      value: resolvedMetrics.risks,
      description: 'Items in risk section',
      color: 'amber'
    },
    {
      label: 'ELAPSED TIME',
      value: `${elapsedSec}s`,
      description: 'Reported execution time',
      color: 'emerald'
    }
  ];

  const accentClasses = {
    sky: 'via-sky-400/80',
    indigo: 'via-indigo-400/70',
    amber: 'via-amber-400/70',
    emerald: 'via-emerald-400/70'
  };

  const textClasses = {
    sky: 'text-sky-400',
    indigo: 'text-indigo-400',
    amber: 'text-amber-400',
    emerald: 'text-emerald-400'
  };

  return (
    <div className="flex flex-col gap-3.5 sm:gap-4">
      {/* LAYER 1: Compact Horizontal Title Block */}
      <div className="relative overflow-hidden bg-gradient-to-r from-neutral-950 via-emerald-950/25 to-neutral-950 border border-neutral-800 rounded-2xl px-4 py-4 sm:px-6 sm:py-5">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />

        <div className="text-[10px] sm:text-[11px] font-mono tracking-widest uppercase text-emerald-400/90 mb-1 flex items-center gap-1.5 font-semibold">
          <span>{category}</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
        </div>

        <h1 className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold tracking-tight text-white font-sans leading-snug break-words">
          {title}
        </h1>

        <p className="text-[clamp(0.55rem,2.1vw,0.875rem)] text-neutral-400 mt-1.5 w-full whitespace-nowrap overflow-hidden text-ellipsis font-sans font-normal">
          Multi-agent research synthesis with structured, rule-based review.
        </p>
      </div>

      {/* LAYER 2: Content and Execution Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5 md:gap-4">
        {metricCards.map((metric) => (
          <div
            key={metric.label}
            className="bg-gradient-to-b from-neutral-900/90 to-neutral-950 border border-neutral-800/90 rounded-2xl p-4 sm:p-5 relative overflow-hidden flex flex-col justify-between"
          >
            <div
              className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent ${accentClasses[metric.color]} to-transparent`}
            />

            <div className="text-[10px] font-mono uppercase tracking-widest text-neutral-400 font-medium">
              {metric.label}
            </div>

            <div className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white font-sans tracking-tight my-1.5 sm:my-2">
              {metric.value}
            </div>

            <div className={`text-[11px] font-sans ${textClasses[metric.color]}`}>
              {metric.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
