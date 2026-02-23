/**
 * api.js - ResumeAI API Service (Supabase Direct Connection)
 * Connects directly to Supabase from the browser. No backend needed.
 */

// Check if Supabase is properly configured
let supabaseClient = null;
let supabaseReady = false;

try {
    if (typeof SUPABASE_URL === 'undefined' || typeof SUPABASE_KEY === 'undefined' ||
        SUPABASE_URL === 'YOUR_SUPABASE_URL_HERE' || SUPABASE_KEY === 'YOUR_SUPABASE_ANON_KEY_HERE') {
        console.warn('⚠️ Supabase not configured! Please update supabase-config.js with your credentials.');
        console.warn('   Get them from: Supabase Dashboard → Settings → API');
    } else {
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
        supabaseReady = true;
        console.log('✅ Supabase connected:', SUPABASE_URL);
    }
} catch (e) {
    console.error('❌ Supabase init failed:', e.message);
}

const api = {

    // ==================== AUTH ====================

    async signup(name, email, password) {
        if (!supabaseReady) throw new Error('Supabase not configured. Please update supabase-config.js');

        // Check if user already exists
        const { data: existing } = await supabaseClient
            .from('users')
            .select('id')
            .eq('email', email.trim())
            .maybeSingle();

        if (existing) {
            throw new Error('Email already exists. Please sign in instead.');
        }

        // Insert new user
        const { data, error } = await supabaseClient
            .from('users')
            .insert([{
                email: email.trim(),
                password: password.trim(),
                name: name.trim()
            }])
            .select()
            .single();

        if (error) throw new Error(error.message);

        console.log('✅ Signup successful:', email);
        return { message: 'User created successfully', user: data };
    },

    async login(email, password) {
        if (!supabaseReady) throw new Error('Supabase not configured. Please update supabase-config.js');

        const { data: user, error } = await supabaseClient
            .from('users')
            .select('*')
            .eq('email', email.trim())
            .maybeSingle();

        if (error) throw new Error(error.message);

        if (!user) {
            throw new Error('No account found with this email. Please create an account first.');
        }

        if (user.password !== password.trim()) {
            throw new Error('Incorrect password. Please try again.');
        }

        console.log('✅ Login successful:', email);
        return {
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                name: user.name || user.email.split('@')[0]
            }
        };
    },

    // ==================== USER STATS ====================

    async getUserStats(userId) {
        if (!supabaseReady) return { resumes_analyzed: 0, average_score: 0, improvement_tips: 0, recent_activity: [] };

        const { data: analyses } = await supabaseClient
            .from('analyses')
            .select('*')
            .eq('user_id', userId)
            .order('analyzed_at', { ascending: false });

        const total = analyses ? analyses.length : 0;
        let avg_score = 0;
        let recent_activity = [];

        if (total > 0) {
            const scores = analyses.map(a => a.score).filter(Boolean);
            avg_score = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

            recent_activity = analyses.slice(0, 5).map(a => ({
                date: (a.analyzed_at || '').substring(0, 10),
                type: 'Analysis',
                name: a.filename || 'Unknown',
                score: a.score || 0
            }));
        }

        return {
            resumes_analyzed: total,
            average_score: avg_score,
            improvement_tips: total * 3,
            recent_activity: recent_activity
        };
    },

    // ==================== UPLOAD & ANALYSIS ====================

    async uploadResume(file, userId) {
        if (!file) throw new Error('No file selected');

        // Simulated AI analysis
        const analysis = {
            score: Math.floor(Math.random() * 20) + 75,
            breakdown: {
                keywords: Math.floor(Math.random() * 15) + 80,
                formatting: Math.floor(Math.random() * 30) + 55,
                experience: Math.floor(Math.random() * 15) + 80,
                education: Math.floor(Math.random() * 25) + 70
            },
            keywords: [
                { name: 'Python', status: 'found', count: 5 },
                { name: 'Flask', status: 'found', count: 3 },
                { name: 'SQL', status: 'low', count: 1 },
                { name: 'Docker', status: 'missing', count: 0 },
                { name: 'REST API', status: 'found', count: 2 },
                { name: 'Git', status: 'found', count: 4 }
            ],
            improvements: [
                'Quantify your achievements with more metrics.',
                'Add a clear professional summary at the top.',
                'Include more keywords related to Cloud Engineering.',
                'Use action verbs to start your bullet points.',
                'Tailor your skills section to the job description.'
            ],
            file_details: {
                filename: file.name,
                uploaded_at: new Date().toISOString()
            }
        };

        // Save to Supabase
        if (supabaseReady && userId) {
            try {
                await supabaseClient.from('analyses').insert([{
                    user_id: userId,
                    filename: file.name,
                    score: analysis.score,
                    breakdown: analysis.breakdown,
                    keywords: analysis.keywords,
                    improvements: analysis.improvements
                }]);
                console.log('✅ Analysis saved to Supabase');
            } catch (e) {
                console.warn('Could not save analysis:', e.message);
            }
        }

        return { success: true, analysis: analysis };
    },

    // ==================== SETTINGS ====================

    async updateProfile(userId, profileData) {
        if (!supabaseReady) throw new Error('Supabase not configured');

        const updateData = {};
        ['name', 'phone', 'location', 'bio', 'role', 'company'].forEach(field => {
            if (profileData[field] !== undefined) {
                updateData[field] = (profileData[field] || '').trim();
            }
        });

        const { error } = await supabaseClient
            .from('users')
            .update(updateData)
            .eq('id', userId);

        if (error) throw new Error(error.message);
        return { message: 'Profile updated successfully' };
    },

    async changePassword(userId, currentPassword, newPassword) {
        if (!supabaseReady) throw new Error('Supabase not configured');

        if (!currentPassword || !newPassword) throw new Error('All fields are required');
        if (newPassword.length < 8) throw new Error('New password must be at least 8 characters');

        const { data: user, error } = await supabaseClient
            .from('users')
            .select('password')
            .eq('id', userId)
            .single();

        if (error || !user) throw new Error('User not found');
        if (user.password !== currentPassword.trim()) throw new Error('Current password is incorrect');

        const { error: updateError } = await supabaseClient
            .from('users')
            .update({ password: newPassword.trim() })
            .eq('id', userId);

        if (updateError) throw new Error(updateError.message);
        return { message: 'Password updated successfully' };
    },

    async deleteAccount(userId) {
        if (!supabaseReady) throw new Error('Supabase not configured');

        const { error } = await supabaseClient
            .from('users')
            .delete()
            .eq('id', userId);

        if (error) throw new Error(error.message);
        return { message: 'Account deleted successfully' };
    }
};

window.api = api;
console.log('✅ api.js loaded');
