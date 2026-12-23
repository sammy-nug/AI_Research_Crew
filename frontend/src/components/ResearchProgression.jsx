import React from 'react';
import { ArrowDown, Activity, Clock, Cpu } from 'lucide-react';

export function ResearchProgression({
  currentAgent,
  agentStatus,
  statusMessage,
  iteration,
  maxIterations,
  telemetry,
  logs = [],
  topic,
  isDemoMode = false
}) {
  const getStageState = (stageName) => {
    if (stageName === 'Researcher') {
      if (currentAgent === 'Researcher') return 'active';
      if (currentAgent === 'Writer' || currentAgent === 'Reviewer') return 'completed';
    }

    if (stageName === 'Writer') {
      if (currentAgent === 'Writer') return 'active';
      if (currentAgent === 'Reviewer') return 'completed';
    }

    if (stageName === 'Reviewer' && currentAgent === 'Reviewer') {
      if (agentStatus === 'rejected') return 'rejected';
      if (agentStatus === 'passed' || agentStatus === 'completed') return 'passed';
      return 'auditing';
    }

    return 'queued';
  };

  const researcherState = getStageState('Researcher');
  const writerState = getStageState('Writer');
  const reviewerState = getStageState('Reviewer');

  const elapsedSeconds = telemetry?.elapsed_seconds ?? 0;
  const estimatedTokens = telemetry?.estimated_tokens ?? 0;

  const getStageClasses = (state, activeColor) => {
    if (state === 'active' || state === 'auditing') {
      return `bg-neutral-900 border-${activeColor}-500/80 shadow-lg ring-1 ring-${activeColor}-500/40`;
    }
    if (state === 'completed' || state === 'passed') {
      return 'bg-neutral-950 border-neutral-700 text-neutral-300';
    }
    if (state === 'rejected') {
      return 'bg-red-950/30 border-red-700 text-red-200';
    }
    return 'bg-neutral-950/60 border-neutral-900 opacity-50';
  };

  const getStatusClasses = (state, activeColor) => {
    if (state === 'active' || state === 'auditing') {
      return `bg-${activeColor}-950 text-${activeColor}-300 border-${activeColor}-500 animate-pulse`;
    }
    if (state === 'completed' || state === 'passed') {
      return 'bg-emerald-950/80 text-emerald-300 border-emerald-600/60';
    }
    if (state === 'rejected') {
      return 'bg-red-950 text-red-300 border-red-600';
    }
    return 'bg-neutral-900 text-neutral-500 border-neutral-800';
  };

  const renderStage = ({
    number,
    name,
    state,
    color,
    activeLabel,
    completedLabel,
    tasks,
    description
  }) => (
    <div className={`p-4 rounded-lg border transition-all duration-300 ${getStageClasses(state, color)}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2.5">
          <span className={`w-6 h-6 rounded flex items-center justify-center font-mono font-bold text-xs ${
            state === 'completed' || state === 'passed'
              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
              : state === 'rejected'
              ? 'bg-red-950 text-red-300 border border-red-600'
              : state === 'active' || state === 'auditing'
              ? `bg-${color}-950 text-${color}-300 border border-${color}-600`
              : 'bg-neutral-800 text-neutral-400'
          }`}>
            {number}
          </span>

          <span className="font-mono text-sm font-bold uppercase tracking-wider text-white">
            {name}
          </span>
        </div>

        <span className={`text-[11px] font-mono px-2.5 py-0.5 rounded font-bold uppercase border ${
          getStatusClasses(state, color)
        }`}>
          {state === 'completed' ? '✓ COMPLETED' :
           state === 'passed' ? '✓ CHECKS PASSED' :
           state === 'rejected' ? '✕ CHECKS REJECTED' :
           state === 'auditing' ? '◉ RUNNING CHECKS' :
           state === 'active' ? activeLabel : '○ QUEUED'}
        </span>
      </div>

      <p className="text-[11px] text-neutral-500 font-sans leading-relaxed mb-2 pl-2 sm:pl-8">
        {description}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-2 font-sans text-xs text-neutral-400 pl-2 sm:pl-8">
        {tasks.map((task) => (
          <span
            key={task}
            className={(state === 'active' || state === 'auditing')
              ? `text-${color}-300 font-medium`
              : ''}
          >
            ● {task}
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl w-full mx-auto my-auto py-8 flex flex-col items-center">
      {/* Workflow Topic Banner */}
      <div className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-5 mb-6 text-center relative overflow-hidden">
        <div className="flex items-center justify-center gap-2 mb-2.5">
          <img
            src="/neo-rc-logo.png"
            alt="The Research Crew Logo"
            className="w-5 h-5 object-contain"
          />

          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-neutral-900 border border-neutral-700 text-xs font-mono text-neutral-300">
            <span className={`w-2 h-2 rounded-full ${
              isDemoMode ? 'bg-amber-400' : 'bg-emerald-400'
            }`} />
            <span className="font-bold text-white">
              {isDemoMode ? 'DEMO WALKTHROUGH' : 'BACKEND WORKFLOW'}
            </span>
            <span className="text-neutral-500">•</span>
            <span>Iteration {iteration} / {maxIterations}</span>
          </div>
        </div>

        <h2 className="text-xl md:text-2xl font-bold font-sans text-white uppercase tracking-tight">
          {topic || 'Research Briefing'}
        </h2>

        <p className="text-xs font-mono text-emerald-400 mt-1.5">
          {statusMessage || 'Multi-agent research and briefing workflow in progress.'}
        </p>
      </div>

      {/* Sequential Agent Workflow */}
      <div className="w-full max-w-2xl flex flex-col items-stretch gap-3 mb-6">
        {renderStage({
          number: '01',
          name: 'RESEARCHER',
          state: researcherState,
          color: 'teal',
          activeLabel: '● GENERATING NOTES',
          completedLabel: 'COMPLETED',
          description: 'Generates research notes using the configured language model.',
          tasks: [
            'Generating research notes',
            'Extracting information',
            'Tagging uncertainty'
          ]
        })}

        <div className="flex justify-center -my-1">
          <div className="w-7 h-7 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center">
            <ArrowDown className="w-3.5 h-3.5 text-neutral-400" />
          </div>
        </div>

        {renderStage({
          number: '02',
          name: 'WRITER',
          state: writerState,
          color: 'indigo',
          activeLabel: '● SYNTHESIZING DRAFT',
          description: 'Turns the generated research notes into a structured executive briefing.',
          tasks: [
            'Synthesizing notes',
            'Organizing findings',
            'Building the briefing'
          ]
        })}

        <div className="flex justify-center -my-1">
          <div className="w-7 h-7 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center">
            <ArrowDown className="w-3.5 h-3.5 text-neutral-400" />
          </div>
        </div>

        {renderStage({
          number: '03',
          name: 'REVIEWER',
          state: reviewerState,
          color: 'emerald',
          activeLabel: '◉ RUNNING AUDIT',
          description: 'Applies deterministic checks to document structure, uncertainty handling and reference presence.',
          tasks: [
            'Checking required sections',
            'Checking uncertainty markers',
            'Checking reference presence'
          ]
        })}
      </div>

      {/* Execution Telemetry */}
      <div className="w-full max-w-2xl bg-neutral-900/90 border border-neutral-800 rounded-lg p-3.5 mb-6 font-mono text-xs flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-neutral-400" />
          <span className="text-neutral-400 font-medium">Elapsed:</span>
          <span className="text-white font-bold">{elapsedSeconds}s</span>
        </div>

        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-neutral-400" />
          <span className="text-neutral-400 font-medium">Estimated tokens:</span>
          <span className="text-white font-bold">
            {estimatedTokens.toLocaleString()}
          </span>
        </div>
      </div>

      <p className="w-full max-w-2xl text-[10px] text-neutral-500 font-sans -mt-4 mb-5">
        Token usage is estimated from text length, not reported provider usage.
        {isDemoMode ? ' Demo activity and telemetry are simulated.' : ''}
      </p>

      {/* Agent Event Stream */}
      <div className="w-full max-w-2xl bg-neutral-950 border border-neutral-800 rounded-lg p-4 font-mono text-xs">
        <div className="text-xs font-sans font-semibold uppercase tracking-wider text-neutral-300 pb-2 mb-2 border-b border-neutral-900 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            Execution Event Log
          </span>

          <span className={`font-mono text-[11px] font-bold ${
            isDemoMode ? 'text-amber-400' : 'text-emerald-400'
          }`}>
            ● {isDemoMode ? 'SIMULATED EVENTS' : 'BACKEND EVENTS'}
          </span>
        </div>

        <div className="h-44 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
          {logs.length === 0 ? (
            <div className="text-neutral-500 text-center py-12 italic">
              Waiting for workflow events...
            </div>
          ) : (
            logs.map((log, index) => (
              <div
                key={index}
                className={`p-1.5 rounded text-[11px] leading-relaxed flex items-start gap-2 ${
                  log.status === 'rejected'
                    ? 'bg-red-950/20 text-red-300 border border-red-900/40'
                    : log.status === 'passed'
                    ? 'bg-emerald-950/20 text-emerald-300 border border-emerald-900/40'
                    : 'text-neutral-300'
                }`}
              >
                <span className="text-neutral-500 shrink-0">
                  {log.timestamp || ''}
                </span>

                <span className={`font-bold shrink-0 ${
                  log.agent === 'Researcher' ? 'text-teal-400' :
                  log.agent === 'Writer' ? 'text-indigo-400' :
                  log.agent === 'Reviewer' ? 'text-emerald-400' :
                  'text-neutral-400'
                }`}>
                  [{log.agent || 'System'}]
                </span>

                <span className="flex-1">{log.message}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
