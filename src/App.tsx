import { useEffect } from 'react';
import { ActivityFeed } from './components/ActivityFeed';
import { AgentConsole } from './components/AgentConsole';
import { Masthead } from './components/Masthead';
import { PracticeCard } from './components/PracticeCard';
import { PrescriptionCard } from './components/PrescriptionCard';
import { ProgramFactsCard } from './components/ProgramFactsCard';
import { QuestionCard } from './components/QuestionCard';
import { ReadinessRing } from './components/ReadinessRing';
import { ReasoningCard } from './components/ReasoningCard';
import { StudyPlan } from './components/StudyPlan';
import { WeakAreas } from './components/WeakAreas';
import { registerWebMCPTools } from './webmcp/register';

export default function App() {
  useEffect(() => registerWebMCPTools(), []);

  return (
    <div className="shell">
      <Masthead />
      <div className="columns">
        <div className="stack">
          <QuestionCard />
          <ReasoningCard />
          <PracticeCard />
          <PrescriptionCard />
          <StudyPlan />
        </div>
        <div className="stack">
          <ReadinessRing />
          <WeakAreas />
          <AgentConsole />
          <ActivityFeed />
          <ProgramFactsCard />
        </div>
      </div>
      <footer className="colophon">
        <strong>Sample data.</strong> The six questions in this demo were written from scratch
        for this open-source project. They are not from the Social Work Test Prep Academy bank,
        which stays private. Readiness scores here are illustrative, not a prediction.{' '}
        <a href="https://github.com/JordanCoin/swtpa-agent-study">Source on GitHub</a>, MIT
        licensed. Built for the OpenAI WebMCP Challenge.
      </footer>
    </div>
  );
}
