/**
 * Model definitions.
 * ID must match the backend query parameter expectations.
 */
export const MODELS = [
    {
        id: 'vgg',
        name: 'VGG-19',
        f1Score: 0.95214,
        icon: 'Activity'
    },
    {
        id: 'efficientnet',
        name: 'EfficientNet-B0',
        f1Score: 0.94995,
        icon: 'Zap'
    },
    {
        id: 'densenet',
        name: 'DenseNet-121',
        f1Score: 0.91274,
        icon: 'Target'
    },
    {
        id: 'ensemble',
        name: 'Ensemble • 3 Models • Slow',
        f1Score: 0.96918,
        icon: 'Layers'
    }
];

/**
 * Styling constants for the different prediction classes.
 * Includes Tailwind classes for badges, gradients, and text.
 */
export const CLASS_COLORS = {
    'Normal': {
        badge: 'bg-emerald-500/20 text-emerald-700 border-emerald-300',
        gradient: 'from-emerald-500 to-green-600',
        bar: 'bg-gradient-to-r from-emerald-400 to-green-500',
        glow: 'shadow-emerald-500/50',
        bg: 'bg-green-500/10',
        text: 'text-green-600'
    },
    'COVID': {
        badge: 'bg-red-500/20 text-red-700 border-red-300',
        gradient: 'from-red-500 to-rose-600',
        bar: 'bg-gradient-to-r from-red-400 to-rose-500',
        glow: 'shadow-red-500/50',
        bg: 'bg-red-500/10',
        text: 'text-red-600'
    },
    'Viral Pneumonia': {
        badge: 'bg-amber-500/20 text-amber-700 border-amber-300',
        gradient: 'from-amber-500 to-orange-600',
        bar: 'bg-gradient-to-r from-amber-400 to-orange-500',
        glow: 'shadow-amber-500/50',
        bg: 'bg-orange-500/10',
        text: 'text-orange-600'
    }
};