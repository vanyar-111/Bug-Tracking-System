import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { Navigation } from '../components/Navigation';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { SeverityBadge } from '../components/SeverityBadge';
import { bugsAPI, commentsAPI, Bug, Comment, TimelineEvent, User, BugStatus } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Clock, Send, ArrowLeft, RefreshCw, CheckCircle2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

export const BugDetail: React.FC = () => {
  const { id } = useParams();
  const { currentUser } = useAuth();

  const [bug, setBug] = useState<Bug | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [history, setHistory] = useState<TimelineEvent[]>([]);
  const [developers, setDevelopers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<BugStatus>('Open');
  const [selectedDeveloper, setSelectedDeveloper] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCommenting, setIsCommenting] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchBug = async (showLoading = true) => {
      if (!id) return;
      try {
        if (showLoading) setLoading(true);
        const data = await bugsAPI.getOne(id);
        if (isMounted) {
          setBug(data.bug);
          setComments(data.comments);
          setHistory(data.history);
          setDevelopers(data.developers);
          if (showLoading) {
            setSelectedStatus(data.bug.status);
            setSelectedDeveloper(data.bug.assigned_to || '');
          }
        }
      } catch (error: any) {
        if (isMounted && showLoading) toast.error(error.message || 'Failed to load bug');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    
    fetchBug(true);

    const interval = setInterval(() => {
      fetchBug(false);
    }, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [id]);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getAvatarColor = (userId: string) => {
    const colors = ['#0D6EFD', '#DC3545', '#28A745', '#FFC107', '#0DCAF0'];
    const index = parseInt(userId) % colors.length;
    return colors[index];
  };

  const handlePostComment = async () => {
    if (!newComment.trim() || !id) return;
    setIsCommenting(true);
    try {
      const data = await commentsAPI.add(id, newComment.trim());
      setComments(prev => [...prev, data.comment]);
      setNewComment('');
      toast.success('Comment posted successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to post comment');
    } finally {
      setIsCommenting(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!id) return;
    setIsUpdating(true);
    try {
      await bugsAPI.updateStatus(id, selectedStatus);
      setBug(prev => prev ? { ...prev, status: selectedStatus } : null);
      toast.success(`Status updated to ${selectedStatus}!`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update status');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAssign = async () => {
    if (!id || !selectedDeveloper) return;
    setIsAssigning(true);
    try {
      await bugsAPI.assign(id, selectedDeveloper);
      const dev = developers.find(d => d.id === selectedDeveloper);
      setBug(prev => prev ? { ...prev, assigned_to: selectedDeveloper, assignee_name: dev?.name, status: 'Assigned' } : null);
      toast.success('Developer assigned successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to assign developer');
    } finally {
      setIsAssigning(false);
    }
  };

  const canUpdateStatus = currentUser?.role === 'Developer' || currentUser?.role === 'Admin';
  const canAssign = currentUser?.role === 'Admin';

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA]">
        <Navigation />
        <div className="pt-16 flex items-center justify-center h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-[#0D6EFD]" />
        </div>
      </div>
    );
  }

  if (!bug) {
    return (
      <div className="min-h-screen bg-[#F8F9FA]">
        <Navigation />
        <div className="pt-16 flex items-center justify-center h-screen">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <p className="text-xl text-[#6C757D] mb-4">Bug not found</p>
            <Link to="/bugs" className="text-[#0D6EFD] hover:text-[#0A58CA] font-medium hover:underline">
              ← Back to All Bugs
            </Link>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <Navigation />
      
      <main className="pt-16">
        <div className="max-w-[1400px] mx-auto px-6 py-8">
          {/* Back Button */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="mb-6">
            <Link to="/bugs" className="inline-flex items-center gap-2 text-[#0D6EFD] hover:text-[#0A58CA] font-medium transition-colors group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to All Bugs
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Bug Header */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-white rounded-lg shadow-sm border border-[#DEE2E6] p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-4">
                  <h1 className="text-2xl font-bold text-[#212529]">Bug #{bug.id}: {bug.title}</h1>
                  <StatusBadge status={bug.status} large />
                </div>
              </motion.div>

              {/* Bug Details */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="bg-white rounded-lg shadow-sm border border-[#DEE2E6] p-6 hover:shadow-md transition-shadow">
                <h2 className="text-lg font-semibold text-[#212529] mb-4">Details</h2>
                <div className="grid grid-cols-2 gap-6">
                  {[
                    { label: 'Severity', value: <SeverityBadge severity={bug.severity} /> },
                    { label: 'Priority', value: <PriorityBadge priority={bug.priority} /> },
                    { label: 'Module', value: <span className="text-sm text-[#212529]">{bug.module}</span> },
                    {
                      label: 'Reopen Count',
                      value: bug.reopen_count > 0 ? (
                        <span className="inline-flex items-center justify-center rounded-xl px-3 py-1.5 text-xs font-medium bg-[#FFC107] text-[#212529]">
                          {bug.reopen_count}x
                        </span>
                      ) : <span className="text-sm text-[#6C757D]">0</span>
                    },
                    { label: 'Reporter', value: <span className="text-sm text-[#212529]">{bug.reporter_name || 'Unknown'}</span> },
                    { label: 'Assignee', value: <span className="text-sm text-[#212529]">{bug.assignee_name || 'Unassigned'}</span> },
                    { label: 'Created', value: <span className="text-sm text-[#212529]">{new Date(bug.created_at).toLocaleDateString()}</span> },
                    { label: 'Updated', value: <span className="text-sm text-[#212529]">{new Date(bug.updated_at).toLocaleDateString()}</span> }
                  ].map((item, index) => (
                    <motion.div key={item.label} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + (index * 0.05) }}>
                      <p className="text-xs font-semibold text-[#6C757D] uppercase mb-2">{item.label}</p>
                      {item.value}
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Description */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                className="bg-white rounded-lg shadow-sm border border-[#DEE2E6] p-6 hover:shadow-md transition-shadow">
                <h2 className="text-lg font-semibold text-[#212529] mb-4">Description</h2>
                <div className="bg-[#F8F9FA] rounded-lg p-4 border border-[#DEE2E6]">
                  <p className="text-sm text-[#212529] leading-relaxed">{bug.description}</p>
                </div>
                {bug.steps_to_reproduce && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-4">
                    <h3 className="text-sm font-semibold text-[#212529] mb-2">Steps to Reproduce</h3>
                    <div className="bg-[#F8F9FA] rounded-lg p-4 border border-[#DEE2E6]">
                      <p className="text-sm text-[#212529] whitespace-pre-line">{bug.steps_to_reproduce}</p>
                    </div>
                  </motion.div>
                )}
              </motion.div>

              {/* Status Update */}
              {canUpdateStatus && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                  className="bg-gradient-to-r from-[#E7F3FF] to-white rounded-lg shadow-sm border border-[#0D6EFD]/20 p-6 hover:shadow-md transition-shadow">
                  <h2 className="text-lg font-semibold text-[#212529] mb-4 flex items-center gap-2">
                    <RefreshCw className="w-5 h-5 text-[#0D6EFD]" />
                    Update Status
                  </h2>
                  <div className="flex items-center gap-3">
                    <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value as BugStatus)}
                      className="flex-1 h-10 px-3 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] transition-all">
                      <option value="Open">🔴 Open</option>
                      <option value="Assigned">🟡 Assigned</option>
                      <option value="In Progress">🟠 In Progress</option>
                      <option value="Fixed">🔵 Fixed</option>
                      <option value="Closed">🟢 Closed</option>
                    </select>
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={handleUpdateStatus} disabled={isUpdating}
                      className="h-10 px-5 bg-[#0D6EFD] hover:bg-[#0A58CA] text-white font-medium rounded-md transition-all flex items-center gap-2 disabled:opacity-50 shadow-sm hover:shadow-md">
                      {isUpdating ? <><RefreshCw className="w-4 h-4 animate-spin" />Updating...</> : <><CheckCircle2 className="w-4 h-4" />Update</>}
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {/* Comments */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
                className="bg-white rounded-lg shadow-sm border border-[#DEE2E6] p-6 hover:shadow-md transition-shadow">
                <h2 className="text-lg font-semibold text-[#212529] mb-4">Comments ({comments.length})</h2>
                <div className="space-y-4 mb-6">
                  <AnimatePresence>
                    {comments.map((comment, index) => (
                      <motion.div key={comment.id}
                        initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex gap-3 p-3 rounded-lg hover:bg-[#F8F9FA] transition-colors">
                        <motion.div whileHover={{ scale: 1.1 }}
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0 shadow-md"
                          style={{ backgroundColor: getAvatarColor(comment.user_id) }}>
                          {getInitials(comment.user_name || 'U')}
                        </motion.div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-semibold text-[#212529]">{comment.user_name}</span>
                            <span className="text-xs text-[#6C757D]">{new Date(comment.created_at).toLocaleDateString()}</span>
                          </div>
                          <p className="text-sm text-[#212529]">{comment.comment}</p>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
                <div className="border-t border-[#DEE2E6] pt-4">
                  <textarea value={newComment} onChange={(e) => setNewComment(e.target.value)} rows={3}
                    className="w-full px-3 py-2 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] resize-none transition-all"
                    placeholder="Add a comment..." />
                  <div className="flex justify-end mt-3">
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={handlePostComment} disabled={!newComment.trim() || isCommenting}
                      className="h-10 px-5 bg-[#0D6EFD] hover:bg-[#0A58CA] text-white font-medium rounded-md transition-all flex items-center gap-2 disabled:opacity-50 shadow-sm hover:shadow-md">
                      {isCommenting ? <><Loader2 className="w-4 h-4 animate-spin" />Posting...</> : <><Send className="w-4 h-4" />Post Comment</>}
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right Column - Sidebar */}
            <div className="space-y-6">
              {/* Assign Developer (Admin Only) */}
              {canAssign && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
                  className="bg-white rounded-lg shadow-sm border border-[#DEE2E6] p-6 hover:shadow-md transition-shadow">
                  <h2 className="text-lg font-semibold text-[#212529] mb-4">Assign Developer</h2>
                  <select value={selectedDeveloper} onChange={(e) => setSelectedDeveloper(e.target.value)}
                    className="w-full h-10 px-3 border border-[#DEE2E6] rounded-md text-sm focus:outline-none focus:border-[#0D6EFD] focus:ring-2 focus:ring-[#E7F3FF] mb-3 transition-all">
                    <option value="">Select Developer</option>
                    {developers.map(dev => (
                      <option key={dev.id} value={dev.id}>{dev.name}</option>
                    ))}
                  </select>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={handleAssign} disabled={!selectedDeveloper || isAssigning}
                    className="w-full h-10 bg-[#0D6EFD] hover:bg-[#0A58CA] text-white font-medium rounded-md transition-all shadow-sm hover:shadow-md disabled:opacity-50 flex items-center justify-center gap-2">
                    {isAssigning ? <><Loader2 className="w-4 h-4 animate-spin" />Assigning...</> : 'Assign'}
                  </motion.button>
                </motion.div>
              )}

              {/* Bug Timeline */}
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
                className="bg-white rounded-lg shadow-sm border border-[#DEE2E6] p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-2 mb-4">
                  <Clock className="w-5 h-5 text-[#0D6EFD]" />
                  <h2 className="text-lg font-semibold text-[#212529]">Bug Timeline</h2>
                </div>
                <div className="space-y-4">
                  {history.map((event, index) => {
                    const isLast = index === history.length - 1;
                    const getEventColor = (field: string) => {
                      switch (field) {
                        case 'created': return 'bg-[#28A745]';
                        case 'assigned': return 'bg-[#0D6EFD]';
                        case 'status': return 'bg-[#FD7E14]';
                        default: return 'bg-[#6C757D]';
                      }
                    };
                    return (
                      <motion.div key={event.id}
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + (index * 0.05) }}
                        className="flex gap-3 relative group">
                        {!isLast && <div className="absolute left-2 top-6 bottom-0 w-0.5 bg-[#DEE2E6] group-hover:bg-[#0D6EFD]/30 transition-colors" />}
                        <motion.div whileHover={{ scale: 1.2 }}
                          className={`w-4 h-4 rounded-full ${getEventColor(event.field_changed)} flex-shrink-0 relative z-10 mt-1 shadow-sm`} />
                        <div className="flex-1 pb-4">
                          <p className="text-sm font-semibold text-[#212529] capitalize">{event.field_changed}</p>
                          <p className="text-xs text-[#6C757D] mt-0.5">{event.user_name}</p>
                          {event.old_value && event.new_value && (
                            <p className="text-xs text-[#6C757D] mt-1">{event.old_value} → {event.new_value}</p>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};