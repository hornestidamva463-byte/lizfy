import { useState, type FormEvent } from 'react';
import { Icon } from '../../components/ui/Icon';
import { registerAndSetActiveStudent } from '../../domain/tracking/storage';
import type { StudentProfile } from '../../domain/tracking/types';
import styles from './StudentEntryGate.module.css';

interface StudentEntryGateProps {
  onEntered: (profile: StudentProfile) => void;
}

export function StudentEntryGate({ onEntered }: StudentEntryGateProps) {
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = studentName.trim();
    const trimmedId = studentId.trim();

    if (!trimmedName && !trimmedId) {
      setErrorMessage('请先填写你的学生姓名和学生编号。');
      return;
    }
    if (!trimmedName) {
      setErrorMessage('请填写你的学生姓名。');
      return;
    }
    if (!trimmedId) {
      setErrorMessage('请填写你的学生编号（学号）。');
      return;
    }
    if (trimmedName.length > 32) {
      setErrorMessage('学生姓名请控制在 32 个字符以内。');
      return;
    }
    if (trimmedId.length > 32) {
      setErrorMessage('学生编号请控制在 32 个字符以内。');
      return;
    }

    setErrorMessage(null);
    const profile = registerAndSetActiveStudent({
      studentName: trimmedName,
      studentId: trimmedId,
    });
    onEntered(profile);
  };

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-entry-title"
    >
      <div className={styles.card}>
        <div className={styles.brandRow}>
          <Icon name="mark" className={styles.brandMark} />
          <span className={styles.brandName}>离析课堂 · LixiLab</span>
          <span className={styles.courseTag}>高中化学必修一 · 离子反应</span>
        </div>

        <h1 id="student-entry-title" className={styles.title}>
          欢迎进入《离子反应》互动学习系统
        </h1>
        <p className={styles.subtitle}>
          进入课堂前，请先录入你的姓名和学生编号，以便为你保存本节课的学习进度与互动记录。
        </p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.field}>
            <label htmlFor="student-name-input" className={styles.label}>
              学生姓名 <span className={styles.required}>*</span>
            </label>
            <input
              id="student-name-input"
              name="studentName"
              type="text"
              autoComplete="name"
              autoFocus
              placeholder="例如：张明"
              className={styles.input}
              value={studentName}
              onChange={(event) => {
                setStudentName(event.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="student-id-input" className={styles.label}>
              学生编号（学号） <span className={styles.required}>*</span>
            </label>
            <input
              id="student-id-input"
              name="studentId"
              type="text"
              autoComplete="off"
              placeholder="例如：20260101"
              className={styles.input}
              value={studentId}
              onChange={(event) => {
                setStudentId(event.target.value);
                if (errorMessage) setErrorMessage(null);
              }}
            />
          </div>

          {errorMessage ? (
            <p className={styles.errorText} role="alert">
              {errorMessage}
            </p>
          ) : null}

          <button type="submit" className={styles.submitBtn}>
            进入学习系统 →
          </button>
        </form>

        <p className={styles.footerNote}>
          提示：如需在同一台电脑上更换学习账号，进入系统后可在右上角点击「切换学生」。
        </p>
      </div>
    </div>
  );
}
