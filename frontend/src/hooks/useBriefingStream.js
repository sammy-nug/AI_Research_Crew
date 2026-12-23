import { useState, useRef, useCallback } from 'react';
import {
  OFFLINE_SAMPLE_TELEMETRY,
  getBriefingForTopic
} from '../utils/offlineSample';

export function useBriefingStream() {
  const [topic, setTopic] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentAgent, setCurrentAgent] = useState(null); // 'Researcher' | 'Writer' | 'Reviewer' | null
  const [agentStatus, setAgentStatus] = useState('idle'); // 'idle' | 'in_progress' | 'passed' | 'rejected' | 'completed' | 'error'
  const [statusMessage, setStatusMessage] = useState('');
  const [iteration, setIteration] = useState(1);
  const [maxIterations, setMaxIterations] = useState(2);
  const [telemetry, setTelemetry] = useState({
    elapsed_seconds: 0,
    estimated_tokens: 0
  });
  const [logs, setLogs] = useState([]);
  const [rejections, setRejections] = useState([]);
  const [markdownContent, setMarkdownContent] = useState('');
  const [error, setError] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const eventSourceRef = useRef(null);
  const timerRef = useRef(null);
  const demoTimeoutsRef = useRef([]);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearDemoTimeouts = useCallback(() => {
    if (demoTimeoutsRef.current) {
      demoTimeoutsRef.current.forEach((id) => clearTimeout(id));
      demoTimeoutsRef.current = [];
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    const startTime = Date.now();
    timerRef.current = setInterval(() => {
      setTelemetry((prev) => ({
        ...prev,
        elapsed_seconds: parseFloat(((Date.now() - startTime) / 1000).toFixed(1))
      }));
    }, 100);
  }, [stopTimer]);

  const resetState = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
    clearDemoTimeouts();
    stopTimer();
    setIsStreaming(false);
    setCurrentAgent(null);
    setAgentStatus('idle');
    setStatusMessage('');
    setIteration(1);
    setMaxIterations(2);
    setTelemetry({ elapsed_seconds: 0, estimated_tokens: 0 });
    setLogs([]);
    setRejections([]);
    setMarkdownContent('');
    setError(null);
    setIsDemoMode(false);
  }, [clearDemoTimeouts, stopTimer]);

  const handleTelemetryEvent = useCallback((payload) => {
    const data = payload.data || payload;
    if (data.agent) setCurrentAgent(data.agent);
    if (data.status) setAgentStatus(data.status);
    if (data.status_message) setStatusMessage(data.status_message);
    if (data.iteration) setIteration(data.iteration);
    if (data.max_iterations) setMaxIterations(data.max_iterations);

    if (data.telemetry) {
      setTelemetry((prev) => ({
        ...prev,
        ...data.telemetry
      }));
    }

    if (data.status_message) {
      setLogs((prev) => [
        ...prev,
        {
          timestamp: new Date().toLocaleTimeString(),
          agent: data.agent || 'System',
          message: data.status_message,
          iteration: data.iteration || 1,
          status: data.status || 'info'
        }
      ]);
    }
  }, []);

  const handleRejectionEvent = useCallback((payload) => {
    const data = payload.data || payload;
    setCurrentAgent('Reviewer');
    setAgentStatus('rejected');
    setStatusMessage(data.status_message || `Draft rejected on Iteration ${data.iteration || 1}. Uncited metric/claim detected.`);

    if (data.rejection_critique) {
      setRejections((prev) => [
        ...prev,
        {
          iteration: data.iteration || 1,
          timestamp: new Date().toLocaleTimeString(),
          ...data.rejection_critique
        }
      ]);
    }

    setLogs((prev) => [
      ...prev,
      {
        timestamp: new Date().toLocaleTimeString(),
        agent: 'Reviewer',
        message: `❌ REJECTED (Iter ${data.iteration}): ${data.rejection_critique?.audit_dimension || 'Audit Check Failed'}`,
        iteration: data.iteration || 1,
        status: 'rejected'
      }
    ]);
  }, []);

  const handleFinalDelivery = useCallback((payload) => {
    const data = payload.data || payload;
    stopTimer();
    setIsStreaming(false);
    setCurrentAgent('Reviewer');
    setAgentStatus('passed');
    setStatusMessage('Rule-based audit checks passed. Briefing ready for review.');

    if (data.markdown_content) {
      setMarkdownContent(data.markdown_content);
    }

    if (data.telemetry) {
      setTelemetry((prev) => ({
        ...prev,
        ...data.telemetry
      }));
    } else if (data.total_elapsed_seconds) {
      setTelemetry((prev) => ({
        ...prev,
        elapsed_seconds: data.total_elapsed_seconds,
        estimated_tokens: data.total_tokens || prev.estimated_tokens
      }));
    }

    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  }, [stopTimer]);

  const handleStreamEvent = useCallback((payload) => {
    if (payload.event === 'agent_telemetry') handleTelemetryEvent(payload);
    else if (payload.event === 'reviewer_rejection') handleRejectionEvent(payload);
    else if (payload.event === 'final_delivery') handleFinalDelivery(payload);
  }, [handleTelemetryEvent, handleRejectionEvent, handleFinalDelivery]);

  const startStream = useCallback((inputTopic, customBackendUrl = null) => {
    const backendUrl = customBackendUrl || import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000/api/briefing/stream';
    resetState();
    setTopic(inputTopic);
    setIsStreaming(true);
    setCurrentAgent('Researcher');
    setAgentStatus('in_progress');
    setStatusMessage('Initiating agentic workflow research crew...');
    startTimer();

    const url = `${backendUrl}?topic=${encodeURIComponent(inputTopic)}`;

    try {
      const es = new EventSource(url);
      eventSourceRef.current = es;

      es.onmessage = (e) => {
        try {
          const payload = JSON.parse(e.data);
          handleStreamEvent(payload);
        } catch (err) {
          console.error('Failed to parse SSE payload:', err, e.data);
        }
      };

      es.addEventListener('agent_telemetry', (e) => {
        try {
          const payload = JSON.parse(e.data);
          handleTelemetryEvent(payload);
        } catch (err) {
          console.error('Error parsing agent_telemetry:', err);
        }
      });

      es.addEventListener('reviewer_rejection', (e) => {
        try {
          const payload = JSON.parse(e.data);
          handleRejectionEvent(payload);
        } catch (err) {
          console.error('Error parsing reviewer_rejection:', err);
        }
      });

      es.addEventListener('final_delivery', (e) => {
        try {
          const payload = JSON.parse(e.data);
          handleFinalDelivery(payload);
        } catch (err) {
          console.error('Error parsing final_delivery:', err);
        }
      });

      es.onerror = (err) => {
        console.warn('SSE stream interrupted or failed:', err);
        es.close();
        eventSourceRef.current = null;
        setError("Connection to backend server unavailable. Use '⚡ Run Interactive Demo' or '⚡ Load Demo Briefing' to present the full workflow.");
        setIsStreaming(false);
        stopTimer();
      };
    } catch (err) {
      setError(`Failed to connect to backend: ${err.message}`);
      setIsStreaming(false);
      stopTimer();
    }
  }, [resetState, startTimer, stopTimer, handleStreamEvent, handleTelemetryEvent, handleRejectionEvent, handleFinalDelivery]);

  /**
   * Run an illustrative presentation walkthrough with simulated agent events
   */
  const runInteractiveDemo = useCallback((inputTopic) => {
    resetState();
    const targetTopic = inputTopic || 'Commercial Fusion Energy Reactor Benchmarks & Timeline';
    setTopic(targetTopic);
    setIsDemoMode(true);
    setIsStreaming(true);
    setCurrentAgent('Researcher');
    setAgentStatus('in_progress');
    setStatusMessage('Demo: simulating research-note generation and information extraction...');
    setIteration(1);
    setMaxIterations(2);
    setTelemetry({ elapsed_seconds: 0, estimated_tokens: 0 });
    startTimer();

    const timestamp = () => new Date().toLocaleTimeString();

    // Stage 1 initial log
    setLogs([
      {
        timestamp: timestamp(),
        agent: 'Researcher',
        message: `Demo simulation: preparing illustrative research notes for "${targetTopic}". No live source search is performed.`,
        iteration: 1,
        status: 'info'
      }
    ]);

    // Stage 2: Researcher finishes, Writer starts (~1.2s)
    const t1 = setTimeout(() => {
      setLogs((prev) => [
        ...prev,
        {
          timestamp: timestamp(),
          agent: 'Researcher',
          message: 'Demo simulation: illustrative research notes prepared. Figures and references are sample content, not independently verified.',
          iteration: 1,
          status: 'completed'
        },
        {
          timestamp: timestamp(),
          agent: 'Writer',
          message: 'Preparing an illustrative draft with the six required briefing sections...',
          iteration: 1,
          status: 'info'
        }
      ]);
      setCurrentAgent('Writer');
      setStatusMessage('Demo: Writer is compiling an illustrative draft from sample research notes...');

    }, 1200);

    // Stage 3: Writer finishes, Reviewer rejects on Iter 1 (~2.5s)
    const t2 = setTimeout(() => {
      const critique = {
        audit_dimension: 'Reference Ledger Completeness',
        failed_line: 'A reference mentioned in the sample research notes is missing from the reference ledger.',
        remediation_note: 'Illustrative review: demonstrate how missing reference entries can be identified by a ledger completeness check.'
      };
      setRejections([
        {
          iteration: 1,
          timestamp: timestamp(),
          ...critique
        }
      ]);
      setLogs((prev) => [
        ...prev,
        {
          timestamp: timestamp(),
          agent: 'Reviewer',
          message: 'DEMO SIMULATION: The example draft is marked for revision because a sample reference entry is missing from the ledger.',
          iteration: 1,
          status: 'rejected'
        }
      ]);
      setCurrentAgent('Reviewer');
      setAgentStatus('rejected');
      setStatusMessage('Demo: illustrating a review finding and routing the sample draft back to Writer.');

    }, 2500);

    // Stage 4: Writer remediates (~3.7s)
    const t3 = setTimeout(() => {
      setIteration(2);
      setCurrentAgent('Writer');
      setAgentStatus('in_progress');
      setStatusMessage('Demo: illustrating a revision to the sample draft and its reference entries...');
      setLogs((prev) => [
        ...prev,
        {
          timestamp: timestamp(),
          agent: 'Writer',
          message: 'Demo simulation: sample draft revised to demonstrate reference attribution. No factual verification is performed.',
          iteration: 2,
          status: 'completed'
        }
      ]);

    }, 3700);

    // Stage 5: Reviewer completes illustrative rule-based checks (~4.9s)
    const t4 = setTimeout(() => {
      stopTimer();
      setCurrentAgent('Reviewer');
      setAgentStatus('passed');
      setStatusMessage('Demo walkthrough complete: the illustrative example passed the configured rule-based checks.');
      setLogs((prev) => [
        ...prev,
        {
          timestamp: timestamp(),
          agent: 'Reviewer',
          message: 'Demo simulation: the example passed the configured structure and reference-presence checks. This is not independent fact-checking.',
          iteration: 2,
          status: 'passed'
        }
      ]);

      const briefing = getBriefingForTopic(targetTopic);
      setMarkdownContent(briefing);
      setIsStreaming(false);
    }, 4900);

    demoTimeoutsRef.current = [t1, t2, t3, t4];
  }, [resetState, startTimer, stopTimer]);

  /**
   * Instantly load illustrative demo briefing without running the backend
   */
  const loadDemoBriefing = useCallback((customTopic) => {
    resetState();
    const targetTopic = customTopic || 'Autonomous Multi-Agent Systems & Deterministic Audit Engines';
    setIsDemoMode(true);
    setTopic(targetTopic);
    const content = getBriefingForTopic(targetTopic);
    setMarkdownContent(content);
    setCurrentAgent('Reviewer');
    setAgentStatus('passed');
    setStatusMessage('Demo briefing loaded. Illustrative content; not independently researched or verified.');
    setIteration(2);
    setMaxIterations(2);
    setTelemetry({
      elapsed_seconds: 0,
      estimated_tokens: 0
    });

    setLogs(OFFLINE_SAMPLE_TELEMETRY.map((item) => ({
      timestamp: '11:00:00 AM',
      agent: item.agent,
      message: item.status_message,
      iteration: item.iteration,
      status: item.status
    })));

    setRejections([
      {
        iteration: 1,
        timestamp: '11:00:21 AM',
        audit_dimension: 'Reference Ledger Completeness',
        failed_line: 'A reference mentioned in the sample research notes is missing from the reference ledger.',
        remediation_note: 'Illustrative example of a reference-ledger completeness check.'
      }
    ]);
  }, [resetState]);

  return {
    topic,
    isStreaming,
    currentAgent,
    agentStatus,
    statusMessage,
    iteration,
    maxIterations,
    telemetry,
    logs,
    rejections,
    markdownContent,
    error,
    isDemoMode,
    startStream,
    resetState,
    loadDemoBriefing,
    runInteractiveDemo
  };
}
