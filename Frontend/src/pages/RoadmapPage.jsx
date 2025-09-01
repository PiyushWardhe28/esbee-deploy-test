import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import RoadmapTable from '../components/RoadmapTable';
import axios from 'axios';

const RoadmapPage = () => {
  const { projectId } = useParams();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        if (projectId) {
          // Fetch specific project
          const response = await axios.get(`http://localhost:5000/api/projects/${projectId}`);
          setSelectedProject(response.data);
          setProjects([response.data]);
        } else {
          // Fetch all projects (fallback)
          const response = await axios.get('http://localhost:5000/api/projects');
          setProjects(response.data);
          if (response.data.length > 0) {
            setSelectedProject(response.data[0]);
          }
        }
      } catch (error) {
        console.error('Error fetching project:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [projectId]);

  const getProjectTimeline = (project) => {
    if (!project || !project.startDate || !project.endDate) {
      return null;
    }
    const startYear = new Date(project.startDate).getFullYear();
    const endYear = new Date(project.endDate).getFullYear();
    return {
      startYear,
      endYear,
      displayText: `${project.name} Timeline Roadmap ${startYear}-${endYear}`,
      defaultYear: endYear // Use end year as default
    };
  };

  const timeline = selectedProject ? getProjectTimeline(selectedProject) : null;

  return (
    <div style={{ minHeight: '100vh', background: '#f5f7fa' }}>
      <Navbar />
      <div style={{ paddingTop: 120, textAlign: 'center' }}>
        {loading ? (
          <div style={{ padding: '40px', color: '#007755' }}>
            <div style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Loading projects...</div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
              <div style={{ width: '12px', height: '12px', backgroundColor: '#007755', borderRadius: '50%', animation: 'bounce 1s infinite' }}></div>
              <div style={{ width: '12px', height: '12px', backgroundColor: '#007755', borderRadius: '50%', animation: 'bounce 1s infinite 0.2s' }}></div>
              <div style={{ width: '12px', height: '12px', backgroundColor: '#007755', borderRadius: '50%', animation: 'bounce 1s infinite 0.4s' }}></div>
            </div>
          </div>
        ) : !selectedProject ? (
          <div style={{ padding: '40px', color: '#007755' }}>
            <div style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Project not found</div>
            <div style={{ color: '#6b7280' }}>Please select a valid project to view the roadmap.</div>
          </div>
        ) : (
          <>
            {/* Project Information Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.5rem',
              flexWrap: 'wrap',
              gap: '1rem',
              backgroundColor: '#fff',
              padding: '1.5rem',
              borderRadius: '8px',
              boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
              maxWidth: '1200px',
              margin: '0 auto 1.5rem auto'
            }}>
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '2rem',
                alignItems: 'center',
              }}>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  minWidth: '150px',
                }}>
                  <span style={{
                    fontSize: '0.8rem',
                    color: '#666',
                    marginBottom: '0.2rem',
                    fontWeight: '500',
                  }}>Product Name</span>
                  <span style={{
                    fontSize: '1rem',
                    fontWeight: '600',
                    color: '#333',
                  }}>{selectedProject.name || 'Not specified'}</span>
                </div>

                {selectedProject.category && (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    minWidth: '150px',
                  }}>
                    <span style={{
                      fontSize: '0.8rem',
                      color: '#666',
                      marginBottom: '0.2rem',
                      fontWeight: '500',
                    }}>Product Category</span>
                    <span style={{
                      fontSize: '1rem',
                      fontWeight: '600',
                      color: '#333',
                    }}>{selectedProject.category}</span>
                  </div>
                )}

                {selectedProject.customer && (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    minWidth: '150px',
                  }}>
                    <span style={{
                      fontSize: '0.8rem',
                      color: '#666',
                      marginBottom: '0.2rem',
                      fontWeight: '500',
                    }}>Customer</span>
                    <span style={{
                      fontSize: '1rem',
                      fontWeight: '600',
                      color: '#333',
                    }}>
                      {selectedProject.customer?.name || 'Not specified'}
                    </span>
                  </div>
                )}

                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  minWidth: '150px',
                }}>
                  <span style={{
                    fontSize: '0.8rem',
                    color: '#666',
                    marginBottom: '0.2rem',
                    fontWeight: '500',
                  }}>Assigned Engineer</span>
                  <span style={{
                    fontSize: '1rem',
                    fontWeight: '600',
                    color: '#333',
                  }}>
                    {selectedProject.assignedEngineer?.name || 'Not assigned'}
                  </span>
                </div>

                {selectedProject.startDate && (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    minWidth: '150px',
                  }}>
                    <span style={{
                      fontSize: '0.8rem',
                      color: '#666',
                      marginBottom: '0.2rem',
                      fontWeight: '500',
                    }}>Start Date</span>
                    <span style={{
                      fontSize: '1rem',
                      fontWeight: '600',
                      color: '#333',
                    }}>
                      {new Date(selectedProject.startDate).toLocaleDateString()}
                    </span>
                  </div>
                )}

                {selectedProject.endDate && (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    minWidth: '150px',
                  }}>
                    <span style={{
                      fontSize: '0.8rem',
                      color: '#666',
                      marginBottom: '0.2rem',
                      fontWeight: '500',
                    }}>End Date</span>
                    <span style={{
                      fontSize: '1rem',
                      fontWeight: '600',
                      color: '#333',
                    }}>
                      {new Date(selectedProject.endDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>

              {selectedProject.projectPicture && (
                <img
                  src={`http://localhost:5000${selectedProject.projectPicture}`}
                  alt="Product Preview"
                  style={{
                    width: '80px',
                    height: '80px',
                    objectFit: 'contain',
                    borderRadius: '6px',
                    border: '1px solid #eee',
                    backgroundColor: '#f5f5f5',
                  }}
                />
              )}
            </div>

            {/* Dynamic Title */}
            <h1 style={{ 
              color: '#007755', 
              fontWeight: 700, 
              fontSize: '2rem', 
              marginBottom: 24 
            }}>
              {timeline ? timeline.displayText : 'Project Timeline Roadmap'}
            </h1>

            <div className="flex justify-center mt-8">
              <RoadmapTable 
                selectedProject={selectedProject}
                defaultYear={timeline?.defaultYear || 2025}
              />
            </div>
          </>
        )}
      </div>
      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
};

export default RoadmapPage; 