import { useLocation, useNavigate } from 'react-router-dom'

function Results() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const { results, role, difficulty } = state || {}

  if (!results) {
    navigate('/dashboard')
    return null
  }

  const totalScore = results.reduce((sum, r) => sum + r.evaluation.score, 0)
  const averageScore = Math.round(totalScore / results.length)

  const getScoreColor = (score) => {
    if (score >= 8) return '#1D9E75'
    if (score >= 6) return '#BA7517'
    return '#E24B4A'
  }

  const getGrade = (score) => {
    if (score >= 9) return 'Excellent 🏆'
    if (score >= 7) return 'Good 👍'
    if (score >= 5) return 'Average 📈'
    return 'Needs Work 💪'
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.logo}>PrepMate</h1>
        <button style={styles.dashboardBtn} onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </button>
      </div>

      <div style={styles.scoreCard}>
        <h2 style={styles.title}>Interview Complete! 🎉</h2>
        <p style={styles.subtitle}>{role} — {difficulty}</p>
        <div style={styles.bigScore} >
          <span style={{ color: getScoreColor(averageScore) }}>
            {averageScore}
          </span>
          <span style={styles.outOf}>/10</span>
        </div>
        <p style={styles.grade}>{getGrade(averageScore)}</p>
        <p style={styles.summary}>
          You answered {results.length} questions with an average score of {averageScore}/10
        </p>
      </div>

      <h3 style={styles.sectionTitle}>Detailed Breakdown</h3>

      {results.map((result, index) => (
        <div key={index} style={styles.resultCard}>
          <div style={styles.resultHeader}>
            <span style={styles.qNumber}>Q{index + 1}</span>
            <span style={styles.qTopic}>{result.topic}</span>
            <span style={{
              ...styles.qScore,
              color: getScoreColor(result.evaluation.score)
            }}>
              {result.evaluation.score}/10
            </span>
          </div>

          <p style={styles.question}>{result.question}</p>

          <div style={styles.answerBox}>
            <p style={styles.answerLabel}>Your Answer:</p>
            <p style={styles.answerText}>{result.answer}</p>
          </div>

          <div style={styles.feedbackGrid}>
            <div style={styles.feedbackItem}>
              <p style={styles.feedbackLabel}>✅ What was good:</p>
              <p>{result.evaluation.whatWasGood}</p>
            </div>
            <div style={styles.feedbackItem}>
              <p style={styles.feedbackLabel}>❌ What was missing:</p>
              <p>{result.evaluation.whatWasMissing}</p>
            </div>
            <div style={styles.feedbackItem}>
              <p style={styles.feedbackLabel}>💡 Perfect answer:</p>
              <p>{result.evaluation.perfectAnswer}</p>
            </div>
            <div style={styles.feedbackItem}>
              <p style={styles.feedbackLabel}>🎯 Tip:</p>
              <p>{result.evaluation.tips}</p>
            </div>
          </div>
        </div>
      ))}

      <button style={styles.retryBtn} onClick={() => navigate('/interview')}>
        Try Another Interview 🚀
      </button>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f0f2f5',
    padding: '2rem',
    maxWidth: '800px',
    margin: '0 auto'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    background: 'white',
    padding: '1rem 2rem',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
  },
  logo: {
    color: '#6C63FF'
  },
  dashboardBtn: {
    padding: '0.5rem 1rem',
    background: '#6C63FF',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer'
  },
  scoreCard: {
    background: 'white',
    padding: '2.5rem',
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    textAlign: 'center',
    marginBottom: '2rem'
  },
  title: {
    fontSize: '1.8rem',
    marginBottom: '0.5rem'
  },
  subtitle: {
    color: '#6C63FF',
    marginBottom: '1.5rem',
    fontSize: '1rem'
  },
  bigScore: {
    fontSize: '5rem',
    fontWeight: '700',
    lineHeight: '1'
  },
  outOf: {
    fontSize: '2rem',
    color: '#888'
  },
  grade: {
    fontSize: '1.3rem',
    fontWeight: '600',
    marginTop: '0.5rem'
  },
  summary: {
    color: '#888',
    marginTop: '0.5rem'
  },
  sectionTitle: {
    fontSize: '1.3rem',
    marginBottom: '1rem',
    color: '#333'
  },
  resultCard: {
    background: 'white',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
    marginBottom: '1.5rem'
  },
  resultHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1rem'
  },
  qNumber: {
    background: '#6C63FF',
    color: 'white',
    padding: '0.3rem 0.7rem',
    borderRadius: '6px',
    fontWeight: '600'
  },
  qTopic: {
    color: '#6C63FF',
    fontSize: '0.9rem',
    flex: 1
  },
  qScore: {
    fontSize: '1.2rem',
    fontWeight: '700'
  },
  question: {
    fontWeight: '600',
    marginBottom: '1rem',
    lineHeight: '1.5'
  },
  answerBox: {
    background: '#f8f9fa',
    padding: '1rem',
    borderRadius: '8px',
    marginBottom: '1rem'
  },
  answerLabel: {
    fontWeight: '600',
    marginBottom: '0.4rem',
    color: '#555'
  },
  answerText: {
    lineHeight: '1.6',
    color: '#333'
  },
  feedbackGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '1rem'
  },
  feedbackItem: {
    background: '#f8f9fa',
    padding: '1rem',
    borderRadius: '8px',
    lineHeight: '1.6'
  },
  feedbackLabel: {
    fontWeight: '600',
    marginBottom: '0.4rem'
  },
  retryBtn: {
    width: '100%',
    padding: '1rem',
    background: '#6C63FF',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '1.1rem',
    cursor: 'pointer',
    marginTop: '1rem',
    marginBottom: '2rem'
  }
}

export default Results