const mongoose = require('mongoose');

const gigSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    budget: {
        type: Number,
        required: true,
    },
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    status: {
        type: String,
        enum: ['Open', 'Allocated'],
        default: 'Open',
    }
}, { timestamps: true });

// Add text index for searching by title
gigSchema.index({ title: 'text' });

module.exports = mongoose.model('Gig', gigSchema);
