const mongoose = require('mongoose');
const MarketingInput = require('./models/MarketingInput');
const FeasibilityStudy = require('./models/FeasibilityStudy');

// Test the data flow from Marketing Input to Feasibility Study
async function testDataFlow() {
    try {
        // Connect to MongoDB
        await mongoose.connect('mongodb://localhost:27017/your_database_name', {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        console.log('Connected to MongoDB');

        // Test data
        const testActivityId = new mongoose.Types.ObjectId();
        
        // Create test Marketing Input data
        const marketingInputData = {
            activityId: testActivityId,
            specType: 'general',
            data: {
                projectName: 'Test Project',
                productType: 'LED Spotlight',
                productCategory: 'Lighting',
                productApplication: 'Industrial',
                proposedVolume: '1000 units',
                proposedPrice: '$50 per unit'
            },
            generalSpecification: {
                projectName: 'Test Project',
                productType: 'LED Spotlight',
                productCategory: 'Lighting',
                productApplication: 'Industrial',
                proposedVolume: '1000 units',
                proposedPrice: '$50 per unit'
            }
        };

        // Save Marketing Input
        const marketingInput = new MarketingInput(marketingInputData);
        await marketingInput.save();
        console.log('Marketing Input saved:', marketingInput._id);

        // Create Feasibility Study
        const feasibilityStudyData = {
            activityId: testActivityId,
            status: { general: 'Pending', technical: 'Pending', test: 'Pending' },
            isAcknowledged: false,
            generalSpecs: {
                projectName: 'Updated Test Project',
                productType: 'LED Spotlight',
                productCategory: 'Lighting',
                productApplication: 'Industrial',
                proposedVolume: '1500 units',
                proposedPrice: '$60 per unit'
            },
            technicalSpecs: {},
            testSpecs: {}
        };

        const feasibilityStudy = new FeasibilityStudy(feasibilityStudyData);
        await feasibilityStudy.save();
        console.log('Feasibility Study saved:', feasibilityStudy._id);

        // Test the merge functionality
        const marketingInputs = await MarketingInput.find({ activityId: testActivityId });
        const feasibilityStudyDoc = await FeasibilityStudy.findOne({ activityId: testActivityId });

        console.log('Marketing Inputs found:', marketingInputs.length);
        console.log('Feasibility Study found:', feasibilityStudyDoc ? 'Yes' : 'No');

        // Test update functionality
        const updatePayload = {
            generalSpecs: {
                projectName: 'Updated Project Name'
            }
        };

        const updatedStudy = await FeasibilityStudy.findOneAndUpdate(
            { activityId: testActivityId },
            { $set: updatePayload },
            { new: true }
        );

        console.log('Updated Feasibility Study:', updatedStudy.generalSpecs);

        console.log('Test completed successfully!');
        
    } catch (error) {
        console.error('Test failed:', error);
    } finally {
        await mongoose.disconnect();
    }
}

// Run the test
testDataFlow(); 