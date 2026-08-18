// ============================================================
// File Name:
// Feedback.jsx
//
// Purpose:
// ------------------------------------------------------------
// Displays AI-generated DSA feedback.
//
// Existing features:
//   - Overall score
//   - Correctness
//   - Time complexity
//   - Space complexity
//   - Strengths
//   - Weaknesses
//   - Suggestions
//   - Interview result
//   - Learning plan
//
// NEW FEATURE:
//   - Progressive AI DSA Coach Hints
//
// Hint flow:
//
//   Feedback Page
//        |
//        v
//   Get Hint - Level 1
//        |
//        v
//   Stronger Hint - Level 2
//        |
//        v
//   Final Hint - Level 3
//
// The hint feature uses the original:
//   - Problem
//   - Language
//   - Code
//   - Approach
//
// ============================================================

import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import ScoreDial from '../components/ScoreDial.jsx'
import FeedbackCard from '../components/FeedbackCard.jsx'

import {
  getHint,
  getErrorMessage,
} from '../services/api.js'


// ============================================================
// Feedback Component
// ============================================================

export default function Feedback() {

  // ==========================================================
  // Router State
  // ==========================================================

  const { state } = useLocation()

  const feedback = state?.feedback

  const problem = state?.problem || ''

  const language = state?.language || 'Python'

  const code = state?.code || ''

  const approach = state?.approach || ''


  // ==========================================================
  // AI Hint State
  // ==========================================================

  // Current hint text
  const [hint, setHint] = useState('')

  // Current hint level
  // 1 -> Basic
  // 2 -> Stronger
  // 3 -> Final
  const [hintLevel, setHintLevel] = useState(1)

  // Loading state
  const [hintLoading, setHintLoading] = useState(false)

  // Error state
  const [hintError, setHintError] = useState('')


  // ==========================================================
  // Reset Hint When Feedback Changes
  // ==========================================================

  useEffect(() => {

    setHint('')

    setHintLevel(1)

    setHintError('')

    setHintLoading(false)

  }, [problem, code])


  // ==========================================================
  // Get AI Hint
  // ==========================================================

  async function handleGetHint() {

    // Prevent request if required data is missing
    if (!problem || !code) {

      setHintError(
        'Problem and code are required to generate a hint.'
      )

      return

    }


    // Prevent more than 3 hints
    if (hintLevel > 3) {

      return

    }


    setHintLoading(true)

    setHintError('')


    try {

      // ------------------------------------------------------
      // Call backend
      // ------------------------------------------------------

      const result = await getHint({

        problem,

        language,

        code,

        approach,

        hint_level: hintLevel,

      })


      // ------------------------------------------------------
      // Handle backend response
      //
      // Supports:
      // {
      //   hint: "..."
      // }
      //
      // or:
      //
      // {
      //   feedback: {
      //      hint: "..."
      //   }
      // }
      // ------------------------------------------------------

      const generatedHint =
        result?.hint ||
        result?.feedback?.hint ||
        result?.message ||
        ''


      if (!generatedHint) {

        throw new Error(
          'The AI did not return a hint.'
        )

      }


      setHint(generatedHint)


    } catch (error) {

      console.error(
        'Hint generation failed:',
        error
      )

      setHintError(
        getErrorMessage(error)
      )


    } finally {

      setHintLoading(false)

    }

  }


  // ==========================================================
  // No Feedback
  // ==========================================================

  if (!feedback) {

    return (

      <div className="max-w-2xl mx-auto px-6 py-24 text-center">

        <p className="font-hand text-2xl text-marker-amber mb-2">
          nothing on the board yet
        </p>


        <h1 className="font-display text-2xl font-bold">
          No feedback to show
        </h1>


        <p className="text-board-faint text-sm mt-2">

          Submit a solution first and your graded feedback
          will appear here.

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


  // ==========================================================
  // Feedback Parsing Error
  // ==========================================================

  if (feedback.error) {

    return (

      <div className="max-w-2xl mx-auto px-6 py-24 text-center">

        <h1 className="font-display text-2xl font-bold text-marker-red">

          Couldn't read the feedback

        </h1>


        <p className="text-board-faint text-sm mt-2">

          {feedback.error}

        </p>


        <Link
          to="/submit"
          className="inline-flex items-center gap-2 mt-6 bg-board-ink text-board-bg font-medium text-sm px-5 py-3 rounded-md hover:bg-board-ink/85 transition-colors"
        >
          Try again
        </Link>

      </div>

    )

  }


  // ==========================================================
  // Main Feedback Page
  // ==========================================================

  return (

    <div className="max-w-4xl mx-auto px-6 py-12">


      {/* =====================================================
          GRADED HEADER
          ===================================================== */}

      <div className="whiteboard border border-board-grid rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row gap-6 sm:items-center">

        <ScoreDial
          score={feedback.overall_score}
        />


        <div className="flex-1 min-w-0">

          {problem && (

            <p className="text-xs font-semibold uppercase tracking-wide text-board-faint mb-1">

              {problem}

            </p>

          )}


          <p className="text-sm leading-relaxed text-board-ink/90">

            {feedback.correctness}

          </p>


          {/* =================================================
              Complexity
              ================================================= */}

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


      {/* =====================================================
          INTERVIEW VERDICT
          ===================================================== */}

      {feedback.interview_result && (

        <p className="font-hand text-xl text-marker-blue mt-8 -rotate-1">

          "{feedback.interview_result}"

        </p>

      )}


      {/* =====================================================
          FEEDBACK CARDS
          ===================================================== */}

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


      {/* =====================================================
          NEW FEATURE
          AI DSA COACH HINT
          ===================================================== */}

      <div className="mt-10 rounded-2xl border border-indigo-200 bg-indigo-50 p-6">


        {/* ===================================================
            Hint Header
            =================================================== */}

        <div className="mb-5">

          <h2 className="text-xl font-bold text-gray-900">

            💡 AI DSA Coach Hint

          </h2>


          <p className="mt-1 text-sm text-gray-600">

            Need help? Get a progressive hint without revealing
            the complete solution.

          </p>

        </div>


        {/* ===================================================
            Hint Level
            =================================================== */}

        <div className="mb-4 flex items-center gap-3">

          <span className="rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm">

            Hint Level {hintLevel} / 3

          </span>


          <span className="text-xs text-gray-500">

            {hintLevel === 1
              ? 'Gentle guidance'
              : hintLevel === 2
              ? 'Stronger direction'
              : 'Almost the solution'
            }

          </span>

        </div>


        {/* ===================================================
            Hint Button
            =================================================== */}

        <button
          onClick={handleGetHint}
          disabled={
            hintLoading ||
            hintLevel > 3 ||
            !problem ||
            !code
          }
          className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >

          {hintLoading

            ? 'Generating hint...'

            : hintLevel === 1

            ? '💡 Get Hint'

            : hintLevel === 2

            ? '💡 Get Stronger Hint'

            : hintLevel === 3

            ? '💡 Get Final Hint'

            : 'Hints Complete'

          }

        </button>


        {/* ===================================================
            Error
            =================================================== */}

        {hintError && (

          <div className="mt-4 rounded-lg bg-red-100 border border-red-200 p-3 text-sm text-red-700">

            {hintError}

          </div>

        )}


        {/* ===================================================
            Hint Output
            =================================================== */}

        {hint && (

          <div className="mt-5 rounded-xl border border-indigo-200 bg-white p-5">


            <div className="mb-2 font-semibold text-indigo-700">

              💡 Hint {hintLevel}

            </div>


            <p className="leading-7 text-gray-700 whitespace-pre-line">

              {hint}

            </p>


            {/* ===============================================
                Stronger Hint Button
                =============================================== */}

            {hintLevel < 3 && (

              <button
                onClick={() => {

                  setHintLevel(
                    (previous) =>
                      previous + 1
                  )

                  setHint('')

                  setHintError('')

                }}
                className="mt-4 rounded-lg border border-indigo-300 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50 transition"
              >

                Get Stronger Hint →

              </button>

            )}


            {/* ===============================================
                Final Hint Completed
                =============================================== */}

            {hintLevel === 3 && (

              <div className="mt-4 text-xs font-medium text-gray-500">

                You've reached the final hint. Try implementing
                the idea yourself before checking a full solution.

              </div>

            )}

          </div>

        )}

      </div>


      {/* =====================================================
          SUBMIT ANOTHER SOLUTION
          ===================================================== */}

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