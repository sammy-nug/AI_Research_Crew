import React from 'react';
import { Activity, Clock, Search, Edit3, ShieldAlert } from 'lucide-react';

const AGENT_STYLES = {
  Researcher: {
    icon: Search,
    color: 'text-teal-400',
    background: 'bg-teal-950/30',
    border: 'border-teal-900/50'
  },
  Writer: {
    icon: Edit3,
    color: 'text-indigo-400',
    background: 'bg-indigo-950/30',
    border: 'border-indigo-900/50'
  },
  Reviewer: {
    icon: ShieldAlert,
    color: 'text-emerald-400',
    background: 'bg-emerald-950/30',
    border: 'border-emerald-900/50'
  },
  System: {
    icon: Activity,
    color: 'text-neutral-400',
    background: 'bg-neutral-900/50',
    border: 'border-neutral-800'
  }
};

export function EvidenceConfidenceGraph({ logs = [], isDemoMode = false }) {
  const events = Array.isArray(logs) ? logs : [];

  return (
    <section className="bg-neutral-950 border border-neutral-800 rounded-2xl p-4 sm:p-5 lg:p-6 relative overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-neutral-800">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400 shrink-0" />
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-white">
            Agent Workflow Timeline
          </h2>
        </div>

        <span className={`text-[10px] font-mono px-2 py-1 rounded border ${
          isDemoMode
            ? 'bg-amber-950/40 text-amber-300 border-amber-800/60'
            : 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60'
        }`}>
          {isDemoMode ? 'SIMULATED DEMO EVENTS' : 'BACKEND EVENT LOG'}
        </span>
      </div>

      <p className="text-xs text-neutral-400 mb-5 leading-relaxed">
        {isDemoMode
          ? 'This timeline displays illustrative events from the demonstration workflow.'
          : 'This timeline displays events reported by the backend during the research workflow.'}
      </p>

      {events.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-neutral-800 rounded-xl">
          <Clock className="w-6 h-6 text-neutral-600 mx-auto mb-2" />
          <p className="text-sm text-neutral-400">
            No workflow events available yet.
          </p>
          <p className="text-xs text-neutral-600 mt-1">
            Events will appear here as the workflow progresses.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((event, index) => {
            const agentName = AGENT_STYLES[event.agent]
              ? event.agent
              : 'System';

            const style = AGENT_STYLES[agentName];
            const AgentIcon = style.icon;

            const isRejected = event.status === 'rejected';
            const isPassed = event.status === 'passed';

            return (
              <div key={`${event.timestamp || 'event'}-${index}`} className="flex gap-3">
                <div className="flex flex-col items-center shrink-0">
                  <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${style.background} ${style.border}`}>
                    <AgentIcon className={`w-4 h-4 ${style.color}`} />
                  </div>

                  {index !== events.length - 1 && (
                    <div className="w-px flex-1 min-h-5 bg-neutral-800 mt-2" />
                  )}
                </div>

                <div className={`flex-1 min-w-0 rounded-lg border p-3 ${
                  isRejected
                    ? 'bg-red-950/20 border-red-900/50'
                    : isPassed
                    ? 'bg-emerald-950/20 border-emerald-900/50'
                    : 'bg-neutral-900/50 border-neutral-800'
                }`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${style.color}`}>
                      {agentName}
                    </span>

                    <div className="flex items-center gap-2">
                      {isRejected && (
                        <span className="text-[10px] font-mono font-bold text-red-400">
                          CHECKS REJECTED
                        </span>
                      )}

                      {isPassed && (
                        <span className="text-[10px] font-mono font-bold text-emerald-400">
                          CHECKS PASSED
                        </span>
                      )}

                      {event.timestamp && (
                        <span className="text-[10px] font-mono text-neutral-500">
                          {event.timestamp}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-neutral-300 leading-relaxed break-words">
                    {event.message || 'Workflow event recorded.'}
                  </p>

                  {event.iteration && (
                    <p className="text-[10px] font-mono text-neutral-500 mt-2">
                      Iteration {event.iteration}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
