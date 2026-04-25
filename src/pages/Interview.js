import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { generateQuestions, evaluateAnswer, startInterview, saveQuestion, completeInterview } from '../utils/api'

function Interview() {
  const [step, setStep] = useState('setup')
  const [role, setRole] = useState('')
  const [difficulty, setDifficulty] = useState('')
  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [evaluation, setEvaluation] = useState(null)
  const [interviewId, setInterviewId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState([])
  const getTimeLimit = (difficulty) => {
    if (difficulty === 'Easy') return 120
    if (difficulty === 'Medium') return 180
    if (difficulty === 'Hard') return 300
    return 120
  }

  const [timeLeft, setTimeLeft] = useState(120)
  const [timerActive, setTimerActive] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    let interval = null
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1)
      }, 1000)
    } else if (timeLeft === 0 && timerActive) {
      setTimerActive(false)
      if (answer.trim()) {
        handleSubmitAnswer()
      } else {
        // No answer given — auto submit empty with low score
        setEvaluation({
          score: 0,
          verdict: 'No Answer',
          whatWasGood: 'N/A',
          whatWasMissing: 'You did not answer this question in time',
          perfectAnswer: 'Make sure to attempt every question even if unsure',
          tips: 'Practice answering within the time limit'
        })
      }
    }
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timerActive, timeLeft])

  const roles = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Data Science', 'System Design']
  const difficulties = ['Easy', 'Medium', 'Hard']

  const handleStart = async () => {
    if (!role || !difficulty) return alert('Please select role and difficulty')
    setLoading(true)
    try {
      const [questionsRes, interviewRes] = await Promise.all([
        generateQuestions({ role, difficulty }),
        startInterview({ role, difficulty })
      ])
      setQuestions(questionsRes.data.questions)
      setInterviewId(interviewRes.data.interviewId)
      setStep('interview')
      setTimeLeft(getTimeLimit(difficulty))
      setTimerActive(true)
    } catch (err) {
      alert('Error starting interview')
    }
    setLoading(false)
  }

  const handleSubmitAnswer = async () => {
    setTimerActive(false)
    setLoading(true)
    try {
      const evalRes = await evaluateAnswer({
        question: questions[currentIndex].question,
        answer,
        role
      })
      const eval_data = evalRes.data.evaluation

      await saveQuestion({
        interviewId,
        question: questions[currentIndex].question,
        topic: questions[currentIndex].topic,
        userAnswer: answer,
        evaluation: eval_data
      })

      setEvaluation(eval_data)
      setResults([...results, { ...questions[currentIndex], answer, evaluation: eval_data }])
    } catch (err) {
      alert('Error evaluating answer')
    }
    setLoading(false)
  }

  const handleNext = async () => {
    if (currentIndex + 1 >= questions.length) {
      await completeInterview({ interviewId })
      navigate('/results', { state: { results, role, difficulty } })
    } else {
      setCurrentIndex(currentIndex + 1)
      setAnswer('')
      setEvaluation(null)
      setTimeLeft(getTimeLimit(difficulty))
      setTimerActive(true)
    }
  }

  if (step === 'setup') {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={styles.title}>Setup Your Interview</h2>

          <div style={styles.section}>
            <p style={styles.label}>Select Role:</p>
            <div style={styles.optionGrid}>
              {roles.map(r => (
                <div
                  key={r}
                  style={{ ...styles.option, ...(role === r ? styles.selected : {}) }}
                  onClick={() => setRole(r)}
                >
                  {r}
                </div>
              ))}
            </div>
          </div>

          <div style={styles.section}>
            <p style={styles.label}>Select Difficulty:</p>
            <div style={styles.optionGrid}>
              {difficulties.map(d => (
                <div
                  key={d}
                  style={{ ...styles.option, ...(difficulty === d ? styles.selected : {}) }}
                  onClick={() => setDifficulty(d)}
                >
                  {d}
                </div>
              ))}
            </div>
          </div>

          <button style={styles.button} onClick={handleStart} disabled={loading}>
            {loading ? 'Preparing Interview...' : 'Start Interview 🚀'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem'
        }}>
          <div style={styles.progress}>
            Question {currentIndex + 1} of {questions.length}
          </div>
          <div style={{
            padding: '0.4rem 1rem',
            borderRadius: '20px',
            background: timeLeft <= 30 ? '#ffebee' : timeLeft <= 60 ? '#fff3e0' : '#f0eeff',
            color: timeLeft <= 30 ? '#E24B4A' : timeLeft <= 60 ? '#E65100' : '#6C63FF',
            fontWeight: '600',
            fontSize: '0.9rem'
          }}>
            ⏱ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            {timeLeft <= 60 && timeLeft > 0 && ' ⚠️'}
          </div>
        </div>

        <h3 style={styles.question}>
          {questions[currentIndex]?.question}
        </h3>
        <p style={styles.topic}>Topic: {questions[currentIndex]?.topic}</p>

        {!evaluation ? (
          <>
            <textarea
              style={styles.textarea}
              placeholder="Type your answer here..."
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={6}
            />
            <button style={styles.button} onClick={handleSubmitAnswer} disabled={loading}>
              {loading ? 'Evaluating...' : 'Submit Answer'}
            </button>
          </>
        ) : (
          <div style={styles.feedback}>
            <div style={styles.scoreRow}>
              <span style={styles.score}>Score: {evaluation.score}/10</span>
              <span style={{
                ...styles.verdict,
                background: evaluation.score >= 8 ? '#e1f5ee' : evaluation.score >= 6 ? '#fff3cd' : '#ffebee',
                color: evaluation.score >= 8 ? '#085041' : evaluation.score >= 6 ? '#856404' : '#c62828'
              }}>
                {evaluation.verdict}
              </span>
            </div>

            <div style={styles.feedbackSection}>
              <p style={styles.feedbackLabel}>✅ What was good:</p>
              <p>{evaluation.whatWasGood}</p>
            </div>
            <div style={styles.feedbackSection}>
              <p style={styles.feedbackLabel}>❌ What was missing:</p>
              <p>{evaluation.whatWasMissing}</p>
            </div>
            <div style={styles.feedbackSection}>
              <p style={styles.feedbackLabel}>💡 Perfect answer:</p>
              <p>{evaluation.perfectAnswer}</p>
            </div>
            <div style={styles.feedbackSection}>
              <p style={styles.feedbackLabel}>🎯 Tip:</p>
              <p>{evaluation.tips}</p>
            </div>
            {evaluation.missingKeywords && (
              <div style={styles.feedbackSection}>
                <p style={styles.feedbackLabel}>🔑 Missing Keywords:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.3rem' }}>
                  {evaluation.missingKeywords.split(',').map((keyword, i) => (
                    <span key={i} style={{
                      background: '#ffebee',
                      color: '#c62828',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '12px',
                      fontSize: '0.85rem',
                      fontWeight: '500'
                    }}>
                      {keyword.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <button style={styles.button} onClick={handleNext}>
              {currentIndex + 1 >= questions.length ? 'See Results 🎉' : 'Next Question →'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f0f2f5',
    padding: '2rem',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-start'
  },
  card: {
    background: 'white',
    padding: '2.5rem',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    width: '100%',
    maxWidth: '700px'
  },
  title: {
    color: '#6C63FF',
    marginBottom: '1.5rem'
  },
  section: {
    marginBottom: '1.5rem'
  },
  label: {
    fontWeight: '600',
    marginBottom: '0.8rem',
    color: '#444'
  },
  optionGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.8rem'
  },
  option: {
    padding: '0.6rem 1.2rem',
    border: '2px solid #ddd',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.9rem'
  },
  selected: {
    border: '2px solid #6C63FF',
    background: '#f0eeff',
    color: '#6C63FF'
  },
  button: {
    width: '100%',
    padding: '0.9rem',
    background: '#6C63FF',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
    marginTop: '1rem'
  },
  progress: {
    color: '#888',
    fontSize: '0.9rem',
    marginBottom: '1rem'
  },
  question: {
    fontSize: '1.2rem',
    lineHeight: '1.6',
    marginBottom: '0.5rem',
    color: '#222'
  },
  topic: {
    color: '#6C63FF',
    fontSize: '0.85rem',
    marginBottom: '1.5rem'
  },
  textarea: {
    width: '100%',
    padding: '1rem',
    borderRadius: '8px',
    border: '1px solid #ddd',
    fontSize: '1rem',
    resize: 'vertical',
    outline: 'none',
    fontFamily: 'inherit'
  },
  feedback: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  scoreRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem'
  },
  score: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#6C63FF'
  },
  verdict: {
    padding: '0.3rem 0.8rem',
    borderRadius: '20px',
    fontWeight: '600',
    fontSize: '0.9rem'
  },
  feedbackSection: {
    background: '#f8f9fa',
    padding: '1rem',
    borderRadius: '8px',
    lineHeight: '1.6'
  },
  feedbackLabel: {
    fontWeight: '600',
    marginBottom: '0.4rem'
  }
}

export default Interview