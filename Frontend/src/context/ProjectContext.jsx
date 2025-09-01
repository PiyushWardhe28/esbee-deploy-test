import React, { createContext, useState } from 'react';
import axios from 'axios';


export const ProjectContext = createContext();

export const ProjectProvider = ({ children }) => {
    const [projects, setProjects] = useState([]);

    const addProject = async (projectData) => {
        try {
            const res = await axios.post('http://localhost:5000/api/projects', projectData);
            setProjects((prev) => [...prev, res.data]);
        } catch (err) {
            console.error('Error adding project:', err);
            throw err; // so form can catch and alert
        }
    };


    return (
        <ProjectContext.Provider value={{ projects, addProject }}>
            {children}
        </ProjectContext.Provider>
    );
};
