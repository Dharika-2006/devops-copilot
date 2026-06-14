// ============================================
// useCommandSession.js — Updated for Phase 2
// Handles full pipeline: intent → plan → safety → execute
// ============================================

import { useState, useCallback } from 'react';
import { parseIntent, runPipeline, getMockAuditLog } from '../api/intentApi';

export const STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  INTENT_DONE: 'intent_done',
  PLAN_REVIEW: 'plan_review',
  EXECUTING: 'executing',
  SUCCESS: 'success',
  REJECTED: 'rejected',
  ERROR: 'error',
};

export function useCommandSession() {
  const [status, setStatus] = useState(STATUS.IDLE);
  const [currentResult, setCurrentResult] = useState(null);
  const [pipelineResult, setPipelineResult] = useState(null);
  const [currentCommand, setCurrentCommand] = useState('');
  const [error, setError] = useState(null);
  const [activeStep, setActiveStep] = useState(-1);
  const [auditLog, setAuditLog] = useState([
    { time: '14:22:01', level: 'SYSTEM', msg: 'Request received' },
    { time: '14:22:02', level: 'PARSER', msg: 'Syntax analysis: OK' },
    { time: '14:22:03', level: 'POLICY', msg: 'ALLOWED (LOW_RISK)' },
    { time: '14:22:04', level: 'EXEC', msg: 'scaling replicas to 5' },
    { time: '14:22:05', level: 'SYSTEM', msg: 'Session completed' },
  ]);
  const [history, setHistory] = useState([
    { id: 1, command: 'scale backend to 5 replicas', action: 'scale', timestamp: '2 min ago' },
    { id: 2, command: 'check logs for auth-service', action: 'logs', timestamp: '15 min ago' },
    { id: 3, command: 'rollback deployment/web-v2', action: 'rollback', timestamp: '1 hour ago' },
  ]);

  const runCommand = useCallback(async (command) => {
    if (!command.trim()) return;
    setStatus(STATUS.LOADING);
    setCurrentCommand(command);
    setError(null);
    setCurrentResult(null);
    setPipelineResult(null);
    setActiveStep(0);

    const stepTimers = [
      setTimeout(() => setActiveStep(1), 400),
      setTimeout(() => setActiveStep(2), 800),
      setTimeout(() => setActiveStep(3), 1100),
    ];

    try {
      const result = await parseIntent(command);
      stepTimers.forEach(clearTimeout);
      setActiveStep(-1);

      if (result.status === 'intent_failed' || result.error) {
        setError(result.error || 'Agent could not parse command');
        setStatus(STATUS.ERROR);
        return;
      }

      result._rawCommand = command;
      setCurrentResult(result);
      setStatus(STATUS.INTENT_DONE);

      const newLog = getMockAuditLog(result.intent?.action);
      setAuditLog(newLog);

      setHistory((prev) => {
        const entry = {
          id: Date.now(),
          command: command.length > 30 ? command.slice(0, 30) + '...' : command,
          action: result.intent?.action || 'unknown',
          timestamp: 'just now',
        };
        return [entry, ...prev].slice(0, 10);
      });
    } catch (err) {
      stepTimers.forEach(clearTimeout);
      setActiveStep(-1);
      setError(err.message || 'Connection error');
      setStatus(STATUS.ERROR);
    }
  }, []);

  const runFullPipeline = useCallback(async (command) => {
    setStatus(STATUS.EXECUTING);
    setActiveStep(0);

    const stepTimers = [
      setTimeout(() => setActiveStep(1), 600),
      setTimeout(() => setActiveStep(2), 1200),
      setTimeout(() => setActiveStep(3), 1800),
    ];

    try {
      const result = await runPipeline(command);
      stepTimers.forEach(clearTimeout);
      setActiveStep(-1);
      setPipelineResult(result);
      setStatus(result.outcome === 'rejected' ? STATUS.REJECTED : STATUS.SUCCESS);
      setAuditLog(getMockAuditLog(result.intent?.action));
    } catch (err) {
      stepTimers.forEach(clearTimeout);
      setActiveStep(-1);
      setError(err.message || 'Pipeline execution failed');
      setStatus(STATUS.ERROR);
    }
  }, []);

  const approvePlan = useCallback(() => {
    runFullPipeline(currentCommand);
  }, [currentCommand, runFullPipeline]);

  const rejectPlan = useCallback(() => {
    setStatus(STATUS.IDLE);
    setCurrentResult(null);
    setPipelineResult(null);
  }, []);

  const reset = useCallback(() => {
    setStatus(STATUS.IDLE);
    setCurrentResult(null);
    setPipelineResult(null);
    setError(null);
    setCurrentCommand('');
    setActiveStep(-1);
  }, []);

  return {
    status, currentResult, pipelineResult,
    currentCommand, error, history, auditLog,
    activeStep, runCommand, approvePlan, rejectPlan, reset,
  };
}
