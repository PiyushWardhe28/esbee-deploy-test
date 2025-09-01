// // Backend/utils/dynamicSchemas.js
// const mongoose = require('mongoose');

// function createProjectSchema(projectId) {
//     const collectionName = `activities_${projectId}`;

//     // Define the schema for activities
//     const activitySchema = new mongoose.Schema({
//         name: String,
//         description: String,
//         startDate: String,
//         endDate: String,
//         productType: String,
//         productCategory: String,
//         application: String,
//         proposedVolume: String,
//         projectId: String,
//     });

//     //  Create the model dynamically only if it doesn't exist
//     if (!mongoose.models[collectionName]) {
//         mongoose.model(collectionName, activitySchema, collectionName);
//         console.log(` Created collection: ${collectionName}`);
//     }
// }

// module.exports = { createProjectSchema };
