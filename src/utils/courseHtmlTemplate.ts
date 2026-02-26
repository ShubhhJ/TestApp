import type { CourseViewModel } from '@/src/types/course.types';

/**
 * Build HTML template for course content display in WebView
 * Includes postMessage protocol for native ↔ WebView communication
 */
export function buildCourseHtml(course: CourseViewModel): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>${course.title}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      line-height: 1.6;
      color: #1f2937;
      background: #ffffff;
      padding: 20px;
    }
    
    .container {
      max-width: 800px;
      margin: 0 auto;
    }
    
    .hero-image {
      width: 100%;
      height: auto;
      border-radius: 12px;
      margin-bottom: 24px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .category-badge {
      display: inline-block;
      background: #eef2ff;
      color: #4f46e5;
      padding: 6px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 12px;
    }
    
    h1 {
      font-size: 28px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 16px;
      line-height: 1.3;
    }
    
    .meta {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
      flex-wrap: wrap;
    }
    
    .rating {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 16px;
      font-weight: 600;
    }
    
    .price {
      font-size: 24px;
      font-weight: 700;
      color: #4f46e5;
    }
    
    .section {
      margin-bottom: 32px;
    }
    
    .section-title {
      font-size: 20px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 12px;
    }
    
    .description {
      font-size: 16px;
      line-height: 1.8;
      color: #4b5563;
    }
    
    .instructor-card {
      background: #f9fafb;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 24px;
    }
    
    .instructor-info {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    
    .instructor-avatar {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: #4f46e5;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      font-weight: 700;
    }
    
    .instructor-avatar img {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      object-fit: cover;
    }
    
    .instructor-details h3 {
      font-size: 18px;
      font-weight: 600;
      color: #111827;
      margin-bottom: 4px;
    }
    
    .instructor-details p {
      font-size: 14px;
      color: #6b7280;
    }
    
    .course-content {
      background: #f9fafb;
      border-radius: 12px;
      padding: 20px;
    }
    
    .content-item {
      padding: 12px 0;
      border-bottom: 1px solid #e5e7eb;
    }
    
    .content-item:last-child {
      border-bottom: none;
    }
    
    .content-item h4 {
      font-size: 16px;
      font-weight: 600;
      color: #111827;
      margin-bottom: 4px;
    }
    
    .content-item p {
      font-size: 14px;
      color: #6b7280;
    }
    
    .loading {
      text-align: center;
      padding: 40px;
      color: #6b7280;
    }
    
    @media (max-width: 640px) {
      body {
        padding: 16px;
      }
      
      h1 {
        font-size: 24px;
      }
      
      .section-title {
        font-size: 18px;
      }
    }
  </style>
</head>
<body>
  <div id="root" class="container">
    <div class="loading">Loading course content...</div>
  </div>
  
  <script>
    // Listen for messages from React Native
    window.addEventListener('message', function(event) {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'COURSE_DATA') {
          renderCourse(data.payload);
        }
      } catch (error) {
      }
    });
    
    // Render course content
    function renderCourse(course) {
      const root = document.getElementById('root');
      
      const instructorInitial = course.instructorName ? course.instructorName.charAt(0).toUpperCase() : 'I';
      const instructorAvatar = course.instructor && course.instructor.avatarUrl
        ? \`<img src="\${course.instructor.avatarUrl}" alt="\${course.instructorName}" />\`
        : instructorInitial;
      
      root.innerHTML = \`
        <img src="\${course.thumbnailUrl}" alt="\${course.title}" class="hero-image" />
        
        <span class="category-badge">\${course.category}</span>
        
        <h1>\${course.title}</h1>
        
        <div class="meta">
          <div class="rating">
            <span>⭐</span>
            <span>\${course.rating.toFixed(1)}</span>
          </div>
          <div class="price">\${formatPrice(course.price)}</div>
        </div>
        
        <div class="section">
          <h2 class="section-title">About This Course</h2>
          <p class="description">\${course.description}</p>
        </div>
        
        <div class="instructor-card">
          <h2 class="section-title">Your Instructor</h2>
          <div class="instructor-info">
            <div class="instructor-avatar">
              \${instructorAvatar}
            </div>
            <div class="instructor-details">
              <h3>\${course.instructorName}</h3>
              <p>\${course.instructor ? course.instructor.email : 'Professional Instructor'}</p>
            </div>
          </div>
        </div>
        
        <div class="section">
          <h2 class="section-title">Course Content</h2>
          <div class="course-content">
            <div class="content-item">
              <h4>📚 Introduction</h4>
              <p>Get started with the fundamentals</p>
            </div>
            <div class="content-item">
              <h4>🎯 Core Concepts</h4>
              <p>Master the essential topics</p>
            </div>
            <div class="content-item">
              <h4>💡 Advanced Topics</h4>
              <p>Deep dive into advanced material</p>
            </div>
            <div class="content-item">
              <h4>🏆 Final Project</h4>
              <p>Apply your knowledge in a real project</p>
            </div>
          </div>
        </div>
      \`;
    }
    
    // Helper function to format price
    function formatPrice(price) {
      return '$' + price.toFixed(2);
    }
    
    // Signal to React Native that WebView is ready
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify({ 
        type: 'WEBVIEW_READY' 
      }));
    }
  </script>
</body>
</html>
  `.trim();
}
