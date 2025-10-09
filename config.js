// config.js - ملف الإعدادات (يجب عدم رفعه على GitHub)
// أضف هذا الملف إلى .gitignore

const CONFIG = {
    supabase: {
        url: "https://mgcbhtnhxyaybpmqmgny.supabase.co",
        key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1nY2JodG5oeHlheWJwbXFtZ255Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4ODQ0NTgsImV4cCI6MjA3NDQ2MDQ1OH0.45IGnbt4zjlJCHVFApNaJ_13E4Iz0eea-XBrLR0-umg"
    },
    admin: {
        secretCode: "5871140"
    },
    storage: {
        bucket: "car-images"
    },
    database: {
        carTable: "cars",
        typeColumn: "type"
    }
};

// تصدير الإعدادات
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}