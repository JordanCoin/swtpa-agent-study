import type { Choice, Question } from '../diagnostic/types';
import { useAppState } from '../state/store';
import { callTool } from '../webmcp/tools';

interface OptionRowProps {
  question: Question;
  chosen: Choice | null;
  correctChoice: Choice | null;
  disabled: boolean;
  onPick: (choice: Choice) => void;
}

function OptionRows({ question, chosen, correctChoice, disabled, onPick }: OptionRowProps) {
  return (
    <div className="options">
      {question.options.map((opt) => {
        const revealed = correctChoice !== null;
        let className = 'option';
        if (revealed) {
          if (opt.key === correctChoice) className += ' option--correct';
          else if (opt.key === chosen) className += ' option--wrong';
          else className += ' option--muted';
        }
        return (
          <button
            key={opt.key}
            type="button"
            className={className}
            disabled={disabled}
            onClick={() => onPick(opt.key)}
          >
            <span className="option__key">{opt.key}</span>
            <span>{opt.text}</span>
          </button>
        );
      })}
    </div>
  );
}

export function QuestionCard() {
  const { session, question, reviewQuestion, lastResult, runningTool } = useAppState();

  if (!session) {
    return (
      <section className="panel">
        <div className="panel__head">
          <h2>No diagnostic running</h2>
          <span className="eyebrow">Waiting</span>
        </div>
        <p className="empty">
          Ask your agent to start a diagnostic, or call <code>start_diagnostic</code> from the
          Agent Console. The question you are asked to answer will appear here.
        </p>
      </section>
    );
  }

  // Reviewing the question just answered.
  if (reviewQuestion && lastResult && lastResult.questionId === reviewQuestion.id) {
    const { progress } = lastResult;
    return (
      <section className="panel">
        <div className="qcard__meta">
          <span className="tag tag--teal">{reviewQuestion.category}</span>
          <span className="tag tag--gold">{session.examLevel}</span>
          <span className="tag tag--plum">
            Question {progress.answered} of {progress.total}
          </span>
        </div>
        <p className="qcard__stem">{reviewQuestion.stem}</p>
        <OptionRows
          question={reviewQuestion}
          chosen={lastResult.choice}
          correctChoice={lastResult.correctChoice}
          disabled
          onPick={() => undefined}
        />
        <div className={`verdict ${lastResult.correct ? 'verdict--right' : 'verdict--wrong'}`}>
          <h3>
            {lastResult.correct
              ? `Correct. ${lastResult.choice} is the keyed answer.`
              : `Not quite. The keyed answer is ${lastResult.correctChoice}.`}
          </h3>
          <p>{lastResult.explanation}</p>
        </div>
        <Progress answered={progress.answered} total={progress.total} />
        <div className="btn-row" style={{ marginTop: 16 }}>
          <button
            type="button"
            className="btn btn--primary"
            disabled={runningTool !== null}
            onClick={() => void callTool('get_current_question')}
          >
            {progress.complete ? 'get_current_question' : 'Next question'}
          </button>
        </div>
      </section>
    );
  }

  if (!question) {
    return (
      <section className="panel">
        <div className="panel__head">
          <h2>Diagnostic complete</h2>
          <span className="eyebrow">{session.examLevel}</span>
        </div>
        <p className="empty">
          Every question is answered. Ask your agent for your readiness score, or call{' '}
          <code>get_readiness</code> from the Agent Console.
        </p>
      </section>
    );
  }

  const answered = lastResult?.progress.answered ?? 0;
  return (
    <section className="panel">
      <div className="qcard__meta">
        <span className="tag tag--teal">{question.category}</span>
        <span className="tag tag--gold">{session.examLevel}</span>
        <span className="tag tag--plum">
          Question {answered + 1} of {session.totalQuestions}
        </span>
      </div>
      <p className="qcard__stem">{question.stem}</p>
      <OptionRows
        question={question}
        chosen={null}
        correctChoice={null}
        disabled={runningTool !== null}
        onPick={(choice) => void callTool('submit_answer', { choice })}
      />
      <Progress answered={answered} total={session.totalQuestions} />
    </section>
  );
}

function Progress({ answered, total }: { answered: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((answered / total) * 100);
  return (
    <div className="progress">
      <div className="progress__track">
        <div className="progress__fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="progress__label">
        {answered} of {total} answered
      </div>
    </div>
  );
}
