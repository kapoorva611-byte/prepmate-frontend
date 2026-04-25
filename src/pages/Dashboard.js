import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getHistory } from '../utils/api'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
function Dashboard() {
  const navigate = useNavigate()
  const name = localStorage.getItem('name')
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const userId = localStorage.getItem('userId')
      const res = await getHistory(userId)
      setHistory(res.data.interviews)
    } catch (err) {
      console.log(err)
    }
    setLoading(false)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('name')
    localStorage.removeItem('userId')
    navigate('/login')
  }

  const getScoreColor = (score) => {
    if (score >= 8) return '#1D9E75'
    if (score >= 6) return '#BA7517'
    return '#E24B4A'
  }
  const getTrend = (index) => {
    if (index === history.length - 1) return null
    const current = history[index].overallScore
    const previous = history[index + 1].overallScore
    if (current > previous) return { arrow: '⬆️', color: '#1D9E75', text: `+${current - previous}` }
    if (current < previous) return { arrow: '⬇️', color: '#E24B4A', text: `-${previous - current}` }
    return { arrow: '➡️', color: '#888', text: '0' }
  }
  const getRoleColor = (role) => {
    const colors = {
      'Frontend Developer': { bg: '#f0eeff', color: '#6C63FF' },
      'Backend Developer': { bg: '#e3f2fd', color: '#1565C0' },
      'Full Stack Developer': { bg: '#e8f5e9', color: '#2E7D32' },
      'Data Science': { bg: '#fff3e0', color: '#E65100' },
      'System Design': { bg: '#fce4ec', color: '#880E4F' }
    }
    return colors[role] || { bg: '#f5f5f5', color: '#333' }
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.logo}>PrepMate</h1>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div style={styles.welcome}>
        <div>
          <h2>Welcome back, {name}! 👋</h2>
          <p style={{ color: '#888', marginTop: '0.3rem' }}>
            Ready to practice your interview skills?
          </p>
        </div>
        <button style={styles.startBtn} onClick={() => navigate('/interview')}>
          Start Interview 🚀
        </button>
      </div>

      {history.length > 0 && (
        <div style={styles.statsRow}>
          <div style={styles.statCard}>
            <p style={styles.statNum}>{history.length}</p>
            <p style={styles.statLabel}>Total Interviews</p>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statNum}>
              {Math.round(history.reduce((sum, h) => sum + h.overallScore, 0) / history.length)}
            </p>
            <p style={styles.statLabel}>Average Score</p>
          </div>
          <div style={styles.statCard}>
            <p style={styles.statNum}>
              {Math.max(...history.map(h => h.overallScore))}
            </p>
            <p style={styles.statLabel}>Best Score</p>
          </div>
        </div>
      )}
      {history.length > 1 && (
        <div style={{
          background: 'white',
          padding: '1rem 1.5rem',
          borderRadius: '12px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}>
          {(() => {
            const latest = history[0].overallScore
            const previous = history[1].overallScore
            if (latest > previous) return (
              <p style={{ fontSize: '1rem', color: '#1D9E75', fontWeight: '500' }}>
                🔥 You're on a roll! Your score improved by {latest - previous} points. Keep it up!
              </p>
            )
            if (latest < previous) return (
              <p style={{ fontSize: '1rem', color: '#E24B4A', fontWeight: '500' }}>
                💪 Keep pushing! You dropped {previous - latest} points but every attempt makes you better.
              </p>
            )
            return (
              <p style={{ fontSize: '1rem', color: '#BA7517', fontWeight: '500' }}>
                👍 Solid consistency! Try a harder difficulty to push your score higher.
              </p>
            )
          })()}
        </div>
      )}
      {history.length > 1 && (
        <div style={{
          background: 'white',
          padding: '1rem 1.5rem',
          borderRadius: '12px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem'
        }}>
          {(() => {
            const roleScores = {}
            history.forEach(h => {
              if (!roleScores[h.role]) roleScores[h.role] = []
              roleScores[h.role].push(h.overallScore)
            })
            const roleAverages = Object.entries(roleScores).map(([role, scores]) => ({
              role,
              average: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
            }))
            const bestRole = roleAverages.sort((a, b) => b.average - a.average)[0]
            return (
              <p style={{ fontSize: '1rem', color: '#6C63FF', fontWeight: '500' }}>
                🏆 You perform best in <strong>{bestRole.role}</strong> interviews with an average of {bestRole.average}/10
              </p>
            )
          })()}
        </div>
      )}
      {history.length > 1 && (
        <div style={styles.chartCard}>
          <h3 style={styles.sectionTitle}>Score Progress 📈</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart
              data={[...history].reverse().map((h, index) => ({
                name: `Interview ${index + 1}`,
                score: h.overallScore,
                role: h.role
              }))}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" fontSize={12} />
              <YAxis domain={[0, 10]} fontSize={12} />
              <Tooltip
                formatter={(value) => [`${value}/10`, 'Score']}
                contentStyle={{ borderRadius: '8px' }}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#6C63FF"
                strokeWidth={3}
                dot={{ fill: '#6C63FF', strokeWidth: 2, r: 5 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <h3 style={styles.sectionTitle}>Interview History</h3>

      {loading ? (
        <p style={{ color: '#888' }}>Loading history...</p>
      ) : history.length === 0 ? (
        <div style={styles.emptyState}>
          <p>No interviews yet. Start your first one! 🎯</p>
        </div>
      ) : (
        history.map((interview, index) => (
          <div key={index} style={styles.historyCard}>
            <div style={styles.historyLeft}>
              <span style={{
                background: getRoleColor(interview.role).bg,
                color: getRoleColor(interview.role).color,
                padding: '0.3rem 0.8rem',
                borderRadius: '20px',
                fontSize: '0.85rem',
                fontWeight: '600',
                display: 'inline-block',
                marginBottom: '0.4rem'
              }}>
                {interview.role}
              </span>
              <p style={styles.historyMeta}>
                {interview.difficulty} · {interview.questions.length} questions · {new Date(interview.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div style={styles.historyRight}>
              <p style={{
                ...styles.historyScore,
                color: getScoreColor(interview.overallScore)
              }}>
                {interview.overallScore}/10
              </p>
              {getTrend(index) && (
                <p style={{
                  fontSize: '0.85rem',
                  color: getTrend(index).color,
                  textAlign: 'right',
                  marginTop: '0.2rem'
                }}>
                  {getTrend(index).arrow} {getTrend(index).text} from last
                </p>
              )}
            </div>
          </div>
        ))

      )}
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
  logoutBtn: {
    padding: '0.5rem 1rem',
    background: '#ff4d4d',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer'
  },
  welcome: {
    background: 'white',
    padding: '2rem',
    borderRadius: '12px',
    marginBottom: '1.5rem',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  startBtn: {
    padding: '0.8rem 1.5rem',
    background: '#6C63FF',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer'
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '1rem',
    marginBottom: '1.5rem'
  },
  statCard: {
    background: 'white',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
    textAlign: 'center'
  },
  statNum: {
    fontSize: '2.5rem',
    fontWeight: '700',
    color: '#6C63FF'
  },
  statLabel: {
    color: '#888',
    fontSize: '0.9rem',
    marginTop: '0.3rem'
  },
  sectionTitle: {
    fontSize: '1.2rem',
    marginBottom: '1rem',
    color: '#333'
  },
  emptyState: {
    background: 'white',
    padding: '2rem',
    borderRadius: '12px',
    textAlign: 'center',
    color: '#888',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
  },
  historyCard: {
    background: 'white',
    padding: '1.2rem 1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
    marginBottom: '1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  historyLeft: {
    flex: 1
  },
  historyRole: {
    fontWeight: '600',
    fontSize: '1rem',
    marginBottom: '0.3rem'
  },
  historyMeta: {
    color: '#888',
    fontSize: '0.85rem'
  },
  historyRight: {
    textAlign: 'right'
  },
  historyScore: {
    fontSize: '1.5rem',
    fontWeight: '700'
  },
  chartCard: {
    background: 'white',
    padding: '1.5rem',
    borderRadius: '12px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
    marginBottom: '1.5rem'
  },
}

export default Dashboard