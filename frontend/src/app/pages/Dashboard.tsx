import { useState, useEffect } from 'react';
import { Navigation } from '../components/Navigation';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { PriorityBadge } from '../components/PriorityBadge';
import { SeverityBadge } from '../components/SeverityBadge';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI, Bug, DashboardStats } from '../services/api';
import { Link } from 'react-router';
import { Eye, Bug as BugIcon, AlertCircle, CheckCircle, Clock, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

export const Dashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({});
  const [recentBugs, setRecentBugs] = useState<Bug[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchDashboard = async (showLoading = true) => {
      try {
        if (showLoading) setLoading(true);
        const data = await dashboardAPI.get();
        if (isMounted) {
          setStats(data.stats);
          setRecentBugs(data.recentBugs);
        }
      } catch (error: any) {
        if (isMounted && showLoading) toast.error(error.message || 'Failed to load dashboard');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    
    fetchDashboard(true);

    const interval = setInterval(() => {
      fetchDashboard(false);
    }, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <Navigation />
      
      <main className="pt-16">
        <div className="max-w-[1200px] mx-auto px-6 py-8">
          {/* Page Header */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <h1 className="text-[32px] font-bold text-[#212529] mb-2">Dashboard Overview</h1>
            <p className="text-[#6C757D]">
              Welcome back, <span className="font-semibold text-[#0D6EFD]">{currentUser?.name}</span>! 👋
            </p>
          </motion.div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-[#0D6EFD]" />
            </div>
          ) : (
            <>
              {/* Statistics Cards */}
              {currentUser?.role === 'Admin' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  <StatCard label="Total Bugs"   value={stats.total      ?? 0} bgColor="bg-[#0D6EFD]" icon={BugIcon}     delay={0.1} />
                  <StatCard label="Open Bugs"    value={stats.open       ?? 0} bgColor="bg-[#DC3545]" icon={AlertCircle} delay={0.2} />
                  <StatCard label="In Progress"  value={stats.inProgress ?? 0} bgColor="bg-[#FD7E14]" icon={Clock}       delay={0.3} />
                  <StatCard label="Closed Bugs"  value={stats.closed     ?? 0} bgColor="bg-[#28A745]" icon={CheckCircle} delay={0.4} />
                </div>
              )}

              {currentUser?.role === 'Developer' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  <StatCard label="Total Assigned" value={stats.total ?? 0} bgColor="bg-[#0D6EFD]" icon={BugIcon}     delay={0.1} />
                  <StatCard label="Open Bugs"      value={stats.open  ?? 0} bgColor="bg-[#FD7E14]" icon={AlertCircle} delay={0.2} />
                  <StatCard label="Fixed/Closed"   value={stats.fixed ?? 0} bgColor="bg-[#28A745]" icon={CheckCircle} delay={0.3} />
                </div>
              )}

              {currentUser?.role === 'Tester' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  <StatCard label="Bugs Reported"  value={stats.reported      ?? 0} bgColor="bg-[#0D6EFD]" icon={BugIcon}     delay={0.1} />
                  <StatCard label="Pending Retest" value={stats.pendingRetest ?? 0} bgColor="bg-[#FFC107]" icon={Clock}       delay={0.2} />
                  <StatCard label="Closed"         value={stats.closed        ?? 0} bgColor="bg-[#28A745]" icon={CheckCircle} delay={0.3} />
                </div>
              )}

              {/* Recent Bugs Table */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white rounded-lg shadow-sm border border-[#DEE2E6] p-6 hover:shadow-md transition-shadow"
              >
                <h2 className="text-xl font-semibold text-[#212529] mb-4">
                  {currentUser?.role === 'Developer' && 'My Assigned Bugs'}
                  {currentUser?.role === 'Tester'    && 'Bugs Reported By Me'}
                  {currentUser?.role === 'Admin'     && 'Recent Bugs'}
                </h2>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-[#F8F9FA] border-b border-[#DEE2E6]">
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">ID</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Title</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Severity</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Priority</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Status</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">
                          {currentUser?.role === 'Developer' ? 'Reporter' : 'Assignee'}
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Date</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-[#6C757D] uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DEE2E6]">
                      {recentBugs.map((bug, index) => (
                        <motion.tr
                          key={bug.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.6 + (index * 0.05) }}
                          className="hover:bg-[#E7F3FF] transition-all h-14 group"
                        >
                          <td className="px-4 py-3 text-sm font-medium text-[#212529]">#{bug.id}</td>
                          <td className="px-4 py-3 text-sm text-[#212529] font-medium">{bug.title}</td>
                          <td className="px-4 py-3 text-sm"><SeverityBadge severity={bug.severity} /></td>
                          <td className="px-4 py-3 text-sm"><PriorityBadge priority={bug.priority} /></td>
                          <td className="px-4 py-3 text-sm"><StatusBadge status={bug.status} /></td>
                          <td className="px-4 py-3 text-sm text-[#6C757D]">
                            {currentUser?.role === 'Developer'
                              ? (bug.reporter_name || '-')
                              : (bug.assignee_name || 'Unassigned')
                            }
                          </td>
                          <td className="px-4 py-3 text-sm text-[#6C757D]">
                            {new Date(bug.created_at).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <Link to={`/bugs/${bug.id}`}
                              className="inline-flex items-center gap-1 text-[#0D6EFD] hover:text-[#0A58CA] font-medium opacity-0 group-hover:opacity-100 transition-all hover:gap-2">
                              <Eye className="w-4 h-4" />
                              View
                            </Link>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {recentBugs.length === 0 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
                    <BugIcon className="w-16 h-16 mx-auto text-[#DEE2E6] mb-4" />
                    <p className="text-[#6C757D] mb-4">No bugs found</p>
                    <Link to="/report"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#0D6EFD] hover:bg-[#0A58CA] text-white rounded-md transition-colors">
                      Report your first bug
                    </Link>
                  </motion.div>
                )}
              </motion.div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};
