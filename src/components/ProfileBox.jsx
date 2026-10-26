import { useEffect, useState } from 'react';
import '../assets/styles/profile-box.css';
import profileImg from '../assets/images/mallam6.webp';
import { profile } from '../data.js';
import { getAllClasses } from '../api/classes';
import {
  Trophy,
  GraduationCap,
  TrendingUp,
  Clock4,
  ClipboardList,
  Eye,
  EyeOff,
  Search,
  Filter,
  Settings,
  UserPlus,
  Users,
  User,
  ChevronLeft,
  BellRing,
  SearchX,
} from 'lucide-react';

const parseAssignedClasses = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const getAssignedClassList = (userInfo) => {
  if (Array.isArray(userInfo?.classes) && userInfo.classes.length) {
    return userInfo.classes;
  }
  if (Array.isArray(userInfo?.class)) {
    return userInfo.class;
  }
  return parseAssignedClasses(userInfo?.class || userInfo?.classes);
};

export default function ProfileBox({ userInfo, onApprove, onDisapprove, onDelete, onSaveClasses }) {
  const isActive = userInfo?.isActive;
  const isStaff = userInfo?.role === 'staff' || userInfo?.role === 'teacher' || !!userInfo?.class || !!userInfo?.classes;
  const [isEditingClasses, setIsEditingClasses] = useState(false);
  const [availableClasses, setAvailableClasses] = useState([]);
  const [draftClasses, setDraftClasses] = useState([]);
  const [selectedClassToAdd, setSelectedClassToAdd] = useState('');

  useEffect(() => {
    setDraftClasses(getAssignedClassList(userInfo));
  }, [userInfo?.class, userInfo?.classes]);

  useEffect(() => {
    const loadClasses = async () => {
      if (!isStaff) return;

      try {
        const response = await getAllClasses();
        const classList = Array.isArray(response)
          ? response
          : Array.isArray(response?.classes)
            ? response.classes
            : [];

        const names = classList
          .map((item) => item?.class || item?.name || item)
          .filter(Boolean)
          .filter((value, index, arr) => arr.indexOf(value) === index);

        setAvailableClasses(names);
      } catch (error) {
        console.error('Failed to load classes for profile box:', error);
        setAvailableClasses([]);
      }
    };

    loadClasses();
  }, [isStaff]);

  const handleAddClass = () => {
    if (!selectedClassToAdd) return;
    setDraftClasses((prev) => {
      const next = [...new Set([...prev, selectedClassToAdd])];
      return next;
    });
    setSelectedClassToAdd('');
  };

  const handleRemoveClass = (className) => {
    setDraftClasses((prev) => prev.filter((item) => item !== className));
  };

  const handleSaveAssignedClasses = async () => {
    if (!onSaveClasses) {
      setIsEditingClasses(false);
      return;
    }

    await onSaveClasses(draftClasses);
    setIsEditingClasses(false);
  };

  const formatName = (name) => {
    if (!name) return '';
    return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
  };

  const fullName = `${formatName(userInfo.firstName)} ${formatName(userInfo.lastName)}`.trim();
  const assignedClassText = getAssignedClassList(userInfo).join(', ') || 'Not assigned';
  const profileSections = isStaff
    ? [{
        id: 'staff-assigned-classes',
        header: 'Assigned Classes',
        details: [{
          id: 1,
          title: 'Classes Managed',
          info: assignedClassText,
        }],
      }]
    : profile;

  return (
    <section className="profile-box__container">
      <div className="profile-box__images">
        <div className="profile-box__picture">
          <img src={profileImg} alt="student's passport" />
        </div>
      </div>

      <div className="profile-box__header-info">
        <div className="profile-box__header-left">
          <h5>{fullName}</h5>
          <p>
            Admission ID:
            <span> {userInfo.username}</span>
          </p>
          <small>{assignedClassText}</small>
        </div>

        <div className="profile-box__header-right">
          <p>
            Registered:
            <span> {new Date(userInfo.createdAt).toLocaleDateString()}</span>
          </p>
          <p>
            Status:
            <span> {userInfo.isActive ? 'Active' : 'Inactive'}</span>
          </p>
        </div>
      </div>

      <div className="profile-box__main-info">
        {isStaff && isEditingClasses ? (
          <div className="profile-box__guardian-details">
            <h6>
              <span className="profile-box__details-icon"><User size={16}/></span>
              Assigned Classes
            </h6>

            <div className="profile-box__details">
              <div>
                <span className="profile-box__details-icon"><User size={16}/></span>
                <div>
                  <small>Classes Managed</small>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                    {draftClasses.length ? (
                      draftClasses.map((item) => (
                        <span
                          key={item}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '6px 10px',
                            borderRadius: '999px',
                            background: '#edf4ff',
                            color: '#1d4ed8',
                            fontSize: '12px',
                            border: '1px solid #bfdbfe',
                          }}
                        >
                          {item}
                          <button
                            type="button"
                            onClick={() => handleRemoveClass(item)}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              color: '#1d4ed8',
                              cursor: 'pointer',
                              fontWeight: '700',
                              padding: 0,
                            }}
                            aria-label={`Remove ${item}`}
                          >
                            Cancel
                          </button>
                        </span>
                      ))
                    ) : (
                      <span style={{ color: '#6b7280' }}>No class selected</span>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '16px' }}>
                <small>Select class to add</small>
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px', alignItems: 'center' }}>
                  <select
                    value={selectedClassToAdd}
                    onChange={(e) => setSelectedClassToAdd(e.target.value)}
                    style={{ flex: 1, minHeight: '38px', borderRadius: '8px', border: '1px solid #d1d5db', padding: '8px 10px' }}
                  >
                    <option value="">Choose a class</option>
                    {availableClasses.map((className) => (
                      <option key={className} value={className}>{className}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddClass}
                    className="btn-small btn-approve"
                    disabled={!selectedClassToAdd}
                  >
                    Add
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                <button type="button" className="btn-small btn-save" onClick={handleSaveAssignedClasses}>
                  Save
                </button>
                <button
                  type="button"
                  className="btn-small btn-secondary"
                  onClick={() => {
                    setDraftClasses(getAssignedClassList(userInfo));
                    setSelectedClassToAdd('');
                    setIsEditingClasses(false);
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        ) : (
          profileSections.map((item) => (
            <div key={item.id} className="profile-box__guardian-details">
              <h6>
                <span className="profile-box__details-icon"><User size={16}/></span>
                {item.header}
              </h6>

              <div className="profile-box__details">
                {item.details.map((index) => (
                  <div key={index.id}>
                    <span className="profile-box__details-icon"><User size={16}/></span>

                    <div>
                      <small>{index.title}</small>
                      <p>{index.info}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}

        {isStaff && !isEditingClasses && (
          <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="btn-small btn-edit" onClick={() => setIsEditingClasses(true)}>
              Edit Classes
            </button>
          </div>
        )}
      </div>

      <div className="profile-box__actions">
        {!isActive ? (
          <button type="button" className="btn-small btn-approve" onClick={() => onApprove?.(userInfo)}>
            Approve
          </button>
        ) : (
          <button type="button" className="btn-small btn-disapprove" onClick={() => onDisapprove?.(userInfo)}>
            Deactivate
          </button>
        )}
        <button type="button" className="btn-small btn-delete" onClick={() => onDelete?.(userInfo)}>
          Delete
        </button>
      </div>
    </section>
  );
}