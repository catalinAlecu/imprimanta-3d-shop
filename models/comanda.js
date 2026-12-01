import mongoose from 'mongoose';

const ComandaSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    produse: {
        type: mongoose.Schema.Types.Mixed,
        default: []
    },
    total: {
        type: Number,
        required: true
    },
    phone: {
        type: String,
        required: true,
        match: [/^(\+40|0)[0-9]{9}$/, 'Introdu un numar de telefon valid (ex: 0712345678).']
    },
    address: {
        street: { type: String, required: true },
        city: { type: String, required: true },
        county: { type: String, required: true },
        zipCode: { type: String, required: true, match: [/^[0-9]{6}$/, 'Codul postal trebuie sa contina exact 6 cifre.'] }
    },
    status: {
        type: String,
        enum: ['In asteptare', 'In curs de livrare', 'Livrata'],
        default: 'In asteptare'
    },

    confirmedByClient: {
        type: Boolean,
        default: false
    }
    
}, {
    timestamps: true
});

export default mongoose.model('Comanda', ComandaSchema);