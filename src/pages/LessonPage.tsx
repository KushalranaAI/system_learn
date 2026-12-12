import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronLeft, Clock, FlaskConical, Maximize2, Play } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { LESSONS, lessonById, outline } from "../content/lessons";
import { useChatSource } from "../chat/store";
import { cuesFromMarkdown } from "../design/world.js";
import { loadProgress, updateProgress } from "../progress";
import { Markdown } from "../ui/Markdown";
import { simsForLesson } from "../sims";
import { SimRunner } from "../sims/ui";

export function LessonPage() {
  const { id = "" } = useParams();
  return <LessonView key={id} id={id} />;
}

function LessonView({ id }: { id: string }) {
  const lesson = lessonById(id);
  const [done, setDone] = useState(() => !!loadProgress().lessons[id]);
  const [read, setRead] = useState(0);
  useChatSource(
    "lesson",
    lesson
      ? {
          label: `Lesson ${lesson.lesson} · ${lesson.title}`,
          suggestions: ["Summarize this lesson in 3 bullets", "Explain the hardest idea here with an example", "Quiz me on this lesson"],
          build: () => ({
            lesson: lesson.lesson,
            title: lesson.title,
            type: lesson.type,
            minutes: lesson.minutes,
            completedByLearner: done,
            text: lesson.body.slice(0, 14000),
          }),
        }
      : null,
  );
  if (!lesson)
    return (
      <div className="page narrow">
        <div className="empty-state">
          <h1>Lesson not found</h1>
          <Link className="btn" to="/path"><ArrowLeft size={16} /> Back to the path</Link>
        </div>
      </div>
    );
  const idx = LESSONS.indexOf(lesson);
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];
  const moduleTitle = outline().find((m) => m.number === lesson.module)?.title;
  const recall = cuesFromMarkdown(lesson.body);
  // The takeaways are the answer to the recall card, so they wait behind it instead of sitting right above it.
  const cut = lesson.body.search(/^## Key takeaways\b/m);
  const takeawaysLast = cut >= 0 && !/^## /m.test(lesson.body.slice(cut + 3));
  const main = takeawaysLast ? lesson.body.slice(0, cut) : lesson.body;
  const toggle = () => {
    updateProgress((p) => (p.lessons[id] = !done));
    setDone(!done);
  };
  return (
    <div
      className="page narrow lesson"
      onScroll={(e) => {
        const el = e.currentTarget;
        setRead(el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight));
      }}
    >
      <div className="read-progress" style={{ transform: `scaleX(${read})` }} />
      <nav className="crumbs">
        <Link to="/path"><ChevronLeft size={14} /> Path</Link>
        <span>/</span>
        <span>Module {lesson.module}{moduleTitle ? ` · ${moduleTitle}` : ""}</span>
      </nav>
      <div className="lesson-meta-row">
        <span className="pill">{lesson.type === "lab" ? <FlaskConical size={12} /> : <BookOpen size={12} />} {lesson.type === "lab" ? "Lab" : "Lesson"} {lesson.lesson}</span>
        <span className="pill"><Clock size={12} /> {lesson.minutes} min</span>
        {done && <span className="pill good"><Check size={12} /> Completed</span>}
      </div>
      <kr-guide className="kr-announce" name="pip" say="Read this one so you can explain it. At the end I'll ask you to tell it back to me, before you see the key points." />
      <Markdown>{main}</Markdown>
      {simsForLesson(lesson.lesson).map((def) => (
        <section key={def.id} className="embedded-sim">
          <div className="embedded-head">
            <span className="embedded-icon"><Play size={16} /></span>
            <div className="grow">
              <p className="eyebrow">Try it yourself</p>
              <h2>{def.title}</h2>
              <p className="muted">{def.blurb}</p>
            </div>
            <Link className="btn small ghost" to={`/sims/${def.id}`} title="Open full screen"><Maximize2 size={14} /> Full screen</Link>
          </div>
          <SimRunner def={def} compact />
        </section>
      ))}
      <kr-recall world="system" lesson-id={lesson.lesson} title={lesson.title} href={`#/lesson/${lesson.lesson}`} cues={JSON.stringify(recall.cues)} qa={JSON.stringify(recall.qa)} />
      {takeawaysLast && (
        <details className="takeaways">
          <summary>Key takeaways (open after you have tried)</summary>
          <Markdown>{lesson.body.slice(cut).replace(/^## .*$/m, "")}</Markdown>
        </details>
      )}
      <div className="lesson-foot">
        <button className={`btn big ${done ? "done" : "primary"}`} onClick={toggle}>
          <Check size={18} /> {done ? "Completed" : "Mark as complete"}
        </button>
        <div className="pager">
          {prev ? (
            <Link className="pager-card" to={`/lesson/${prev.lesson}`}>
              <small><ArrowLeft size={12} /> Previous</small>
              <b>{prev.title}</b>
            </Link>
          ) : <span />}
          {next && (
            <Link className="pager-card next" to={`/lesson/${next.lesson}`} onClick={() => !done && (updateProgress((p) => (p.lessons[id] = true)), setDone(true))}>
              <small>Next <ArrowRight size={12} /></small>
              <b>{next.title}</b>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
