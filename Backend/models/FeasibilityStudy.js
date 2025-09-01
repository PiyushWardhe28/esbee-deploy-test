const mongoose = require('mongoose');

const FeasibilityStudySchema = new mongoose.Schema({
    activityId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Activity',
        required: [true, 'Activity ID is required'],
        index: true
    },
    generalSpecs: {
        projectName: { type: String, trim: true },
        startDate: { type: String, trim: true },
        endDate: { type: String, trim: true },
        productType: { type: String, trim: true },
        productCategory: { type: String, trim: true },
        productApplication: { type: String, trim: true },
        proposedVolume: { type: String, trim: true },
        proposedPrice: { type: String, trim: true },
        customerType: { type: String, trim: true },
        availability: { type: String, trim: true },
        customerDrawingSupport: { type: String, trim: true },
        approvalRequired: [{ type: String, trim: true }],
        safetyStandardsRef: { type: String, trim: true },
        protoSample: { type: String, trim: true },
        description: { type: String, trim: true },
        // Add other general specifications as needed
    },
    technicalSpecs: {
        ratedVoltage: { type: String, trim: true },
        operatingVoltage: { type: String, trim: true },
        powerConsumption: { type: String, trim: true },
        luxAtDistance1: { type: String, trim: true },
        luxAtDistance2: { type: String, trim: true },
        colorsLED: { type: String, trim: true },
        productApplicationDayNight: { type: String, trim: true },
        operatingCondition: { type: String, trim: true },
        operatingTempRange: { type: String, trim: true },
        powerFactor: { type: String, trim: true },
        connectionDetails: { type: String, trim: true },
        pcbDetails: { type: String, trim: true },
        electricalLife: { type: String, trim: true },
        lvgp: { type: String, trim: true },
        ratedCurrent: { type: String, trim: true },
        functionType: { type: String, trim: true },
        contactType: { type: String, trim: true },
        colourAsPerRAL: { type: String, trim: true },
        mechanicalCycle: { type: String, trim: true },
        mcadOperatingConditions: { type: String, trim: true },
        mcadOperatingTemp: { type: String, trim: true },
        storageTemp: { type: String, trim: true },
        operatingForces: { type: String, trim: true },
        maxOperatingDistance: { type: String, trim: true },
        degreeOfProtection: { type: String, trim: true },
        weightCriteria: { type: String, trim: true },
        mountingDetails: { type: String, trim: true },
        flamabilityClass: { type: String, trim: true },
        referenceDrawing: { type: String, trim: true },
        ratedInsulationVoltage: { type: String, trim: true },
    },
    testSpecs: {
        surgeTest: { type: String, trim: true },
        hvTest: { type: String, trim: true },
        environmentTest: { type: String, trim: true },
        thermalTest: { type: String, trim: true },
        switchingTest: { type: String, trim: true },
        waterSprayTest: { type: String, trim: true },
        ipRatingTest: { type: String, trim: true },
        weldingRequirement: { type: String, trim: true },
        insulationResistanceTest: { type: String, trim: true },
        temperatureTest: { type: String, trim: true },
        enduranceTest: { type: String, trim: true },
        vibrationShockTest: { type: String, trim: true },
        impactTest: { type: String, trim: true },
        saltSprayTest: { type: String, trim: true },
        ingressProtectionDetails: { type: String, trim: true },
    },
    status: {
        general: {
            type: String,
            enum: ['Pending', 'Approved', 'Rejected', 'Needs Review'],
            default: 'Pending'
        },
        technical: {
            type: String,
            enum: ['Pending', 'Approved', 'Rejected', 'Needs Review'],
            default: 'Pending'
        },
        test: {
            type: String,
            enum: ['Pending', 'Approved', 'Rejected', 'Needs Review'],
            default: 'Pending'
        }
    },
    acknowledged: {
        general: {
            type: Boolean,
            default: false
        },
        technical: {
            type: Boolean,
            default: false
        },
        test: {
            type: Boolean,
            default: false
        }
    },
    files: [{
        originalname: { type: String, required: true },
        filename: { type: String, required: true },
        path: { type: String, required: true },
        size: { type: Number },
        mimetype: { type: String },
        uploadDate: {
            type: Date,
            default: Date.now
        }
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    updatedAt: {
        type: Date
    }
}, {
    collection: 'feasibilitystudies',
    timestamps: true,  // Automatically adds createdAt and updatedAt
    toJSON: { virtuals: true },  // Include virtuals when converted to JSON
    toObject: { virtuals: true },
    minimize: false,
    strict: true  // Changed from false to true
});

// Add pre-save hook to update timestamps
FeasibilityStudySchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

// Add query helper for easier status queries
FeasibilityStudySchema.query.byStatus = function (status) {
    return this.where({ status });
};

// Add instance method to update specs
FeasibilityStudySchema.methods.updateSpecs = function (specType, updates) {
    this[`${specType}Specs`] = { ...this[`${specType}Specs`], ...updates };
    return this.save();
};

// Add virtual for quick access to all specs
FeasibilityStudySchema.virtual('allSpecs').get(function () {
    return {
        general: this.generalSpecs,
        technical: this.technicalSpecs,
        test: this.testSpecs
    };
});

// Add text index for searchable fields
FeasibilityStudySchema.index({
    'generalSpecs.projectName': 'text',
    'generalSpecs.description': 'text'
});

module.exports = mongoose.model('FeasibilityStudy', FeasibilityStudySchema);