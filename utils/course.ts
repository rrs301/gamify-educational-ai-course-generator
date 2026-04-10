import { db } from "@/db";
import { chapters as chaptersTable, courseEnrollments, courses, quizzes as quizzesTable, subtopics as subtopicsTable } from "@/db/schema";
import { generateCourseContent, generateCourseBannerImage } from "./gemini";
import { handleGamificationAction } from "./gamification";
import { uploadToImageKit } from "./imagekit";

/**
 * Forges a complete course using AI and saves it to the database.
 */
export async function forgeCourse(topic: string, difficulty: string, userId: number) {
  try {
    console.log(`Forging course for topic: ${topic} (${difficulty}) for user ${userId}`);

    // 1. Generate Course Content from Gemini
    const courseData = await generateCourseContent(topic, difficulty);

    // 1.5 Generate Course Banner
    let bannerImageUrl = `https://images.unsplash.com/photo-1614850523296-d8c1af93d400?q=80&w=2070&auto=format&fit=crop`; // fallback
    try {
      console.log("Generating banner image...");
      const base64Image = await generateCourseBannerImage(courseData.title, courseData.category);
      if (base64Image) {
        console.log("Uploading banner image to ImageKit...");
        const fileName = `${courseData.title.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase()}_banner.png`;
        bannerImageUrl = await uploadToImageKit(base64Image, fileName);
        console.log("Image uploaded to:", bannerImageUrl);
      }
    } catch (bannerError) {
      console.error("Failed to generate or upload banner image:", bannerError);
    }

    // 2. Persist Course Data
    // drizzle-orm/neon-http does not support db.transaction(), so these writes
    // must be executed sequentially with the shared db instance.
    const [newCourse] = await db.insert(courses).values({
      title: courseData.title,
      description: courseData.description,
      category: courseData.category,
      totalChapters: courseData.chapters.length,
      difficulty: difficulty,
      icon: courseData.icon,
      bannerImage: bannerImageUrl,
    }).returning();

    // Automatically enroll the user
    await db.insert(courseEnrollments).values({
      userId: userId,
      courseId: newCourse.id,
      currentChapter: "Chapter 1",
      progress: 0,
      isCompleted: 0,
    });

    // Insert Chapters, Subtopics, and Quizzes
    for (let i = 0; i < courseData.chapters.length; i++) {
      const chapter = courseData.chapters[i];
      const [newChapter] = await db.insert(chaptersTable).values({
        courseId: newCourse.id,
        title: chapter.title,
        orderNumber: i + 1,
      }).returning();

      for (let j = 0; j < chapter.subtopics.length; j++) {
        const subtopic = chapter.subtopics[j];
        const [newSubtopic] = await db.insert(subtopicsTable).values({
          chapterId: newChapter.id,
          title: subtopic.title,
          content: subtopic.content,
          orderNumber: j + 1,
        }).returning();

        await db.insert(quizzesTable).values({
          subtopicId: newSubtopic.id,
          question: subtopic.quiz.question,
          options: JSON.stringify(subtopic.quiz.options),
          correctAnswer: subtopic.quiz.correctAnswer,
        });
      }
    }

    console.log("Successfully forged and enrolled user in course:", newCourse.id);

    // Trigger Gamification Checks
    // Non-blocking call to ensure UI is fast, but handle error locally
    handleGamificationAction(userId, "CREATE_COURSE").catch(err => console.error("Gamification error:", err));

    return newCourse;
  } catch (error) {
    console.error("Error in forgeCourse:", error);
    throw error;
  }
}
