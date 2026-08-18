import { Link, useLocation } from 'react-router-dom'
import ScoreDial from '../components/ScoreDial.jsx'
import FeedbackCard from '../components/FeedbackCard.jsx'

export default function Feedback() {
  const { state } = useLocation()
  const feedback = state?.feedback
  const problem = state?.problem

  if (!feedback) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <p className="font-hand text-2xl text-marker-amber mb-2">nothing on the board yet</p>
        <h1 className="font-display text-2xl font-bold">No feedback to show</h1>
        <p className="text-board-faint text-sm mt-2">
          Submit a solution first and your graded feedback will appear here.
        </p>
        <Link
          to="/submit"
          className="inline-flex items-center gap-2 mt-6 bg-board-ink text-board-bg font-medium text-sm px-5 py-3 rounded-md hover:bg-board-ink/85 transition-colors"
        >
          Submit a solution
        </Link>
      </div>
    )
  }

  if (feedback.error) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-marker-red">Couldn't read the feedback</h1>
        <p className="text-board-faint text-sm mt-2">{feedback.error}</p>
        <Link
          to="/submit"
          className="inline-flex items-center gap-2 mt-6 bg-board-ink text-board-bg font-medium text-sm px-5 py-3 rounded-md hover:bg-board-ink/85 transition-colors"
        >
          Try again
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      {/* graded header */}
      <div className="whiteboard border border-board-grid rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row gap-6 sm:items-center">
        <ScoreDial score={feedback.overall_score} />
        <div className="flex-1 min-w-0">
          {problem && (
            <p className="text-xs font-semibold uppercase tracking-wide text-board-faint mb-1">
              {problem}
            </p>
          )}
          <p className="text-sm leading-relaxed text-board-ink/90">{feedback.correctness}</p>
          <div className="flex flex-wrap gap-2 mt-4">
            {feedback.time_complexity && (
              <span className="font-mono text-xs bg-board-ink text-board-bg px-2.5 py-1 rounded">
                time {feedback.time_complexity}
              </span>
            )}
            {feedback.space_complexity && (
              <span className="font-mono text-xs bg-board-ink text-board-bg px-2.5 py-1 rounded">
                space {feedback.space_complexity}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* interview verdict, written like a marker note across the top */}
      {feedback.interview_result && (
        <p className="font-hand text-xl text-marker-blue mt-8 -rotate-1">
          "{feedback.interview_result}"
        </p>
      )}

      {/* annotations */}
      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <FeedbackCard
          title="Strengths"
          items={feedback.strengths}
          tone="green"
          emptyText="No specific strengths called out."
        />
        <FeedbackCard
          title="Weaknesses"
          items={feedback.weaknesses}
          tone="red"
          emptyText="No weaknesses called out."
        />
        <FeedbackCard
          title="Suggestions"
          items={feedback.suggestions}
          tone="amber"
          emptyText="No suggestions given."
        />
        <FeedbackCard
          title="Learning plan"
          items={feedback.learning_plan}
          tone="blue"
          emptyText="No follow-up topics suggested."
        />
      </div>

      <div className="mt-10 flex justify-center">
        <Link
          to="/submit"
          className="text-sm font-medium text-board-faint hover:text-board-ink transition-colors"
        >
          ← Submit another solution
        </Link>
      </div>
    </div>
  )
}
