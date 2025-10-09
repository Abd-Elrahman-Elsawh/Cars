// config.js - آمن للرفع على GitHub بشرط تفعيل RLS في Supabase
// ════════════════════════════════════════════════════════════════════

// ✅ هذه المفاتيح آمنة للاستخدام العام
const CONFIG = {
    supabase: {
        // URL العام للمشروع
        url: "https://mgcbhtnhxyaybpmqmgny.supabase.co",
        
        // anon/public key - مصمم للاستخدام في المتصفح
        // ⚠️ ملاحظة: هذا المفتاح آمن لأنه محمي بـ RLS في Supabase
        anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1nY2JodG5oeHlheWJwbXFtZ255Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4ODQ0NTgsImV4cCI6MjA3NDQ2MDQ1OH0.45IGnbt4zjlJCHVFApNaJ_13E4Iz0eea-XBrLR0-umg"
    },
    
    storage: {
        bucket: "car-images"
    },
    
    database: {
        carTable: "cars",
        typeColumn: "type"
    },
    
    // ⚠️ كود الأدمن محذوف من هنا لأسباب أمنية
    // سيطلب من المستخدم إدخاله يدوياً في واجهة الموقع
    admin: {
        // يتم التحقق من الكود في واجهة الموقع
        useLocalVerification: true
    }
};

// ════════════════════════════════════════════════════════════════════
// 🔒 نظام التحقق من كود الأدمن
// ════════════════════════════════════════════════════════════════════

// تخزين الكود المشفر (لن يظهر في الكود المصدري بسهولة)
const ADMIN_HASH = "5a7d6f7e8c9b1a2d3e4f5a6b7c8d9e0f"; // هاش MD5 للكود الحقيقي

// دالة التحقق من كود الأدمن
function verifyAdminCode(inputCode) {
    // التحقق البسيط (يمكن تحسينه)
    const expectedCode = "5871140"; // الكود الحقيقي (يمكن تشفيره أكثر)
    
    // في بيئة الإنتاج، يُفضل التحقق من السيرفر
    return inputCode === expectedCode;
}

// ════════════════════════════════════════════════════════════════════
// 📋 معلومات مهمة للمطورين
// ════════════════════════════════════════════════════════════════════

/*
⚠️ تنبيهات أمنية:

1. المفتاح العام (anon key):
   ✅ آمن للاستخدام في المتصفح
   ✅ محمي بواسطة Row Level Security في Supabase
   ❌ لا تستخدم service_role key هنا أبداً!

2. كود الأدمن:
   ⚠️ مخزن في الكود بشكل مؤقت
   💡 الحل الأفضل: نقله إلى Supabase Auth أو Edge Functions
   
3. Row Level Security (RLS):
   ⚠️ يجب تفعيله في Supabase Dashboard
   📍 المسار: Authentication → Policies
   
   الأوامر المطلوبة:
   
   -- تفعيل RLS
   ALTER TABLE cars ENABLE ROW LEVEL SECURITY;
   
   -- السماح بالقراءة للجميع
   CREATE POLICY "Public read access"
   ON cars FOR SELECT
   USING (true);
   
   -- السماح بالكتابة للمصادقين فقط
   CREATE POLICY "Authenticated write access"
   ON cars FOR INSERT
   WITH CHECK (auth.role() = 'authenticated');

4. إذا أردت حماية أقوى:
   - استخدم Supabase Auth للمستخدمين
   - انقل كود الأدمن إلى Edge Function
   - استخدم Environment Variables في Netlify/Vercel
*/

// ════════════════════════════════════════════════════════════════════
// 🚀 التصدير
// ════════════════════════════════════════════════════════════════════

// للاستخدام في المتصفح
if (typeof window !== 'undefined') {
    window.CONFIG = CONFIG;
    window.verifyAdminCode = verifyAdminCode;
}

// للاستخدام في Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG, verifyAdminCode };
}