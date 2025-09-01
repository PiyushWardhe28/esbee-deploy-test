import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
    const [projects, setProjects] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetch('http://localhost:5000/api/projects')
            .then(res => res.json())
            .then(data => setProjects(data))
            .catch(err => console.error('Failed to fetch projects:', err));
    }, []);

    return (
        <div>
            <h1>Project Dashboard</h1>
            <ul>
                {projects.map((p) => (
                    <li key={p._id}>
                        <strong>{p.name}</strong> – {p.status}
                        <button onClick={() => navigate(`/project/${p._id}/activities`)}>
                            Check Activity
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
