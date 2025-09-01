import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import ProjectForm from '../components/ProjectForm';

export default function Home() {
  const [projects, setProjects] = useState([]);
  const [isVisible, setIsVisible] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/projects');
        setProjects(res.data);
        console.log("✅ Fetched projects:", res.data);
      } catch (err) {
        console.error("❌ Failed to fetch projects:", err);
      }
    };

    fetchProjects();
    setTimeout(() => setIsVisible(true), 100);
  }, []);

  const handleCheckActivities = (projectId) => {
    navigate(`/project/${projectId}/activities`);
  };

  const handleAddProject = () => {
    setShowProjectForm(true);
  };

  const handleOpenImage = (imageUrl) => {
    window.open(`http://localhost:5000${imageUrl}`, '_blank');
  };

  const handleOpenLocation = (location) => {
    // Try to detect if we're in Electron
    if (window.require) {
      try {
        const { shell } = window.require('electron');
        shell.openPath(location);
        return;
      } catch (e) {
        console.error('Electron openPath failed:', e);
      }
    }

    // Fallback for web browsers
    if (navigator.userAgent.includes('Windows')) {
      // Try Windows-specific approach
      try {
        const formattedPath = location.replace(/\//g, '\\');
        window.open(`file:///${formattedPath}`);
      } catch (e) {
        console.error('Windows file open failed:', e);
        showPathFallback(location);
      }
    } else {
      // Generic fallback
      showPathFallback(location);
    }
  };

  const showPathFallback = (location) => {
    // Create a nice-looking modal or alert with the path
    const shouldCopy = confirm(`File location:\n\n${location}\n\nPress OK to copy to clipboard.`);
    if (shouldCopy) {
      navigator.clipboard.writeText(location)
        .then(() => alert('Path copied to clipboard!'))
        .catch(() => alert('Could not copy path'));
    }
  };

  const pageStyle = {
    padding: '6rem 2rem 2rem 2rem',
    fontFamily: 'Segoe UI, sans-serif',
    backgroundColor: 'rgba(255, 255, 255,0.01)',
    minHeight: '100vh',
    opacity: isVisible ? 1 : 0,
    transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
    transition: 'opacity 0.6s ease, transform 0.6s ease',
  };

  const headerRowStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  };

  const headingStyle = {
    fontSize: '2.5rem',
    color: '#0ABAB5',
    margin: 0,
  };

  const projectCardStyle = {
    backgroundColor: '#ffffff',
    padding: '1.2rem',
    marginBottom: '1rem',
    borderRadius: '10px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
    transition: 'transform 0.3s ease',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  };

  const projectContentStyle = {
    flex: 1,
  };

  const titleStyle = {
    fontSize: '1.4rem',
    marginBottom: '0.3rem',
    color: '#0ABAB5',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  };

  const serialNumberStyle = {
    backgroundColor: '#0ABAB5',
    color: 'white',
    borderRadius: '50%',
    width: '25px',
    height: '25px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '0.8rem',
  };

  const descriptionStyle = {
    fontSize: '1rem',
    marginBottom: '0.8rem',
    color: '#666',
  };

  const locationLinkStyle = {
    color: '#0ABAB5',
    textDecoration: 'underline',
    fontSize: '0.9rem',
    cursor: 'pointer',
    marginTop: '5px',
    display: 'block',
  };

  const imageContainerStyle = {
    marginLeft: '20px',
    textAlign: 'center',
  };

  const projectImageStyle = {
    width: '100px',
    height: '100px',
    objectFit: 'contain',
    backgroundColor: '#f5f5f5',
    borderRadius: '8px',
    border: '1px solid #eee',
    cursor: 'pointer',
    transition: 'transform 0.2s ease',
    padding: '4px', // Added padding
    boxSizing: 'border-box'
  };

  const buttonStyle = {
    backgroundColor: '#0ABAB5',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  };

  const addButtonStyle = {
    backgroundColor: '#0ABAB5',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'transform 0.3s ease',
  };

  const buttonHoverStyle = {
    backgroundColor: '#007755',
    transform: 'scale(1.05)',
  };

  const buttonActiveStyle = {
    transform: 'scale(0.95)',
  };

  const modalOverlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  };

  return (
    <div style={pageStyle}>
      <div style={headerRowStyle}>
        <h1 style={headingStyle}>Home Page</h1>
        <button
          style={addButtonStyle}
          onMouseEnter={(e) => Object.assign(e.target.style, buttonHoverStyle)}
          onMouseLeave={(e) => Object.assign(e.target.style, addButtonStyle)}
          onMouseDown={(e) => Object.assign(e.target.style, buttonActiveStyle)}
          onMouseUp={(e) => Object.assign(e.target.style, buttonHoverStyle)}
          onClick={handleAddProject}
        >
          + Add Project
        </button>
      </div>

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {projects.map((p, index) => (
          <li key={p._id} style={projectCardStyle}>
            <div style={projectContentStyle}>
              <h3 style={titleStyle}>
                <span style={serialNumberStyle}>{index + 1}</span>
                {p.name}
              </h3>
              {p.location && (
                <span
                  style={locationLinkStyle}
                  onClick={() => handleOpenLocation(p.location)}
                  title="Click to open file location"
                >
                  {p.location}
                </span>
              )}
              <button
                style={buttonStyle}
                onMouseEnter={(e) => Object.assign(e.target.style, buttonHoverStyle)}
                onMouseLeave={(e) => Object.assign(e.target.style, buttonStyle)}
                onMouseDown={(e) => Object.assign(e.target.style, buttonActiveStyle)}
                onMouseUp={(e) => Object.assign(e.target.style, buttonHoverStyle)}
                onClick={() => handleCheckActivities(p._id)}
              >
                Go to Details
              </button>
            </div>

            {p.projectPicture && (
              <div style={imageContainerStyle}>
                <img
                  src={`http://localhost:5000${p.projectPicture}`}
                  alt="Project Preview"
                  style={projectImageStyle}
                  onClick={() => handleOpenImage(p.projectPicture)}
                  onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                  onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                  title="Click to view full image"
                />
              </div>
            )}
          </li>
        ))}
      </ul>

      {showProjectForm && (
        <div style={modalOverlayStyle}>
          <ProjectForm
            onClose={() => setShowProjectForm(false)}
            onSuccess={(newProject) => {
              setProjects([...projects, newProject]);
              setShowProjectForm(false);
            }}
          />
        </div>
      )}
    </div>
  );
}