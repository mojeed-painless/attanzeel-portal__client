import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCurrentUser } from '../api/auth';
import { getSettings } from '../api/settings';
import { getClassSubjects } from '../api/classes';
import { toSentenceCase } from '../data';
import {
  Trophy,
  GraduationCap,
  TrendingUp,
  Clock4,
  ClipboardList,
} from 'lucide-react';


export default function DashboardPortal() {
  const user = getCurrentUser();
  const userRole = user?.role;
  const userClass = user?.class;
  const userDepartment = user?.department;
  const [settings, setSettings] = useState({
    currentTerm: 'First Term',
    currentSession: '2025/2026',
    totalStudents: 0,
  });
  const [studentStats, setStudentStats] = useState({
    subjects: '0',
    avgScore: '0%',
    attendance: '0%',
    tasks: '0',
  });

  const adminInfoData = [
    { title: 'TOTAL STUDENTS', value: settings.totalStudents ?? '0', IconComponent: GraduationCap, color: '#2563eb' },
    { title: 'NUMBER OF SUBJECTS', value: '62', IconComponent: TrendingUp, color: '#10B981' },
    { title: 'CURRENT TERM', value: settings.currentTerm, IconComponent: Clock4, color: '#F59E0B' },
    { title: 'ACADEMIC SESSION', value: settings.currentSession, IconComponent: ClipboardList, color: '#ef4444' },
  ];

  useEffect(() => {
    let isActive = true;

    const initializeData = async () => {
      try {
        const response = await getSettings();
        if (isActive && response.success) {
          setSettings(response.settings);
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
      }

      if (!isActive) return;
      if (userRole !== 'student') return;
      if (!userClass) {
        console.warn('Cannot fetch student subjects because user.class is missing', {
          role: userRole,
          className: userClass,
        });
        return;
      }

      try {
        const response = await getClassSubjects(userClass, userDepartment);
        if (!isActive) return;

        if (response.success && response.subjectCount != null) {
          setStudentStats((prev) => ({
            ...prev,
            subjects: response.subjectCount.toString(),
          }));
        } else {
          console.warn('Unexpected subjects response:', response);
        }
      } catch (error) {
        console.error('Error fetching student subjects:', error.message);
        if (error.response) {
          console.error('API error response:', error.response.data);
        }
      }
    };

    initializeData();

    return () => {
      isActive = false;
    };
  }, [userClass, userDepartment, userRole]);

  return (
    <>
       <section className="user-info__header">
        <div>
          <h4 className="user-info__name">Welcome back, {user?.role === 'admin' ? toSentenceCase(user?.lastName) : 
             user?.role === 'staff' ? user?.title + ' ' + toSentenceCase(user?.lastName) :
            toSentenceCase(user?.firstName)}!</h4>
          <small>{settings.currentTerm}, {settings.currentSession} Session - {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</small>
        </div>

        {user?.role === 'student' && (
          <div className="user-info__rank">
            <Trophy size={16} className="truphy-icon" />
            <small>Ranked #4 in {user?.class}</small>
          </div>
        )}
        </section>

        <section className="portal__statistics">

        {user?.role === 'student' && (
    
          <div className="portal__statistics-cards">
          {[
            { title: 'SUBJECTS', value: studentStats.subjects, Icon: GraduationCap, color: '#3B82F6' },
            { title: 'AVG. SCORE', value: studentStats.avgScore, Icon: TrendingUp, color: '#10B981' },
            { title: 'ATTENDANCE', value: studentStats.attendance, Icon: Clock4, color: '#F59E0B' },
            { title: 'TASKS', value: studentStats.tasks, Icon: ClipboardList, color: '#ef4444' },
          ].map((item) => {
            const { title, value, Icon, color } = item;
            return (
              <div key={title} className="statistics__card" style={{background: color}}>
                <span className='stats-icon' >
                  <Icon size={25}/>
                </span>
                <h4>{value}</h4>
                <p>{title}</p>
                <span className='stats-icon2' >
                  <Icon strokeWidth={1.2} size={125}/>
                </span>
              </div>
            );
          })}
        </div>)}

        {user?.role === 'admin' && (
          <>
          <div className="portal__statistics-cards">
            {adminInfoData.map((item) => {
              const { title, value, IconComponent, color } = item;
              return (
                <div key={title} className="statistics__card" style={{background: color}}>
                  <span className='stats-icon' >
                    <IconComponent size={25}/>
                  </span>
                  <h4>{value}</h4>
                  <p>{title}</p>
                  <span className='stats-icon2' >
                    <IconComponent strokeWidth={1.2} size={125}/>
                  </span>
                </div>
              );
            })}
          </div>
          </>
      )}
       </section>
    </>
  );
}