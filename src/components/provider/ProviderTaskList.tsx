/**
 * Service Provider Task List
 * 
 * This component shows available service tasks to providers.
 * Implements smart grouping for multi-service orders.
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  Calendar,
  Users,
  CheckCircle,
  AlertCircle,
  Package,
  ArrowRight,
  Loader
} from 'lucide-react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import type { ServiceTask, TaskGroup } from '../../types/serviceTasks';
import { groupRelatedTasks, acceptTask } from '../../utils/serviceTaskManager';

interface ProviderTaskListProps {
  providerId: string;
  providerName: string;
  providerSkills: string[];
  providerLocation: { city: string; state: string };
}

export default function ProviderTaskList({
  providerId,
  providerName,
  providerSkills,
  providerLocation
}: ProviderTaskListProps) {
  const [tasks, setTasks] = useState<ServiceTask[]>([]);
  const [taskGroups, setTaskGroups] = useState<TaskGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');

  useEffect(() => {
    loadTasks();
  }, [providerId, selectedDate]);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const tasksRef = collection(db, 'service_tasks');
      
      // Query pending tasks matching provider skills
      let q = query(
        tasksRef,
        where('status', '==', 'pending'),
        where('providerId', '==', null),
        where('serviceCategory', 'in', providerSkills.slice(0, 10))
      );
      
      if (selectedDate) {
        q = query(q, where('date', '==', selectedDate));
      }
      
      const snapshot = await getDocs(q);
      const loadedTasks: ServiceTask[] = [];
      
      snapshot.forEach(doc => {
        const data = doc.data();
        
        // Filter by location
        if (data.address.city === providerLocation.city || 
            data.address.state === providerLocation.state) {
          loadedTasks.push({
            ...data,
            estimatedStartTime: data.estimatedStartTime.toDate(),
            estimatedEndTime: data.estimatedEndTime.toDate(),
            createdAt: data.createdAt.toDate(),
            updatedAt: data.updatedAt.toDate(),
            statusHistory: data.statusHistory.map((h: any) => ({
              ...h,
              timestamp: h.timestamp.toDate()
            }))
          } as ServiceTask);
        }
      });
      
      setTasks(loadedTasks);
      
      // Group related tasks
      const groups = groupRelatedTasks(loadedTasks);
      setTaskGroups(groups);
    } catch (error) {
      console.error('Error loading tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptTask = async (taskId: string, acceptGroup: boolean = false) => {
    setAccepting(taskId);
    try {
      const result = await acceptTask(taskId, providerId, providerName, acceptGroup);
      
      if (result.success) {
        alert(`✅ ${result.message}\n💰 Total Earnings: ₹${result.totalEarnings}`);
        // Reload tasks
        await loadTasks();
      } else {
        alert(`❌ ${result.message}`);
      }
    } catch (error) {
      console.error('Error accepting task:', error);
      alert('Failed to accept task. Please try again.');
    } finally {
      setAccepting(null);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-indigo-600 rounded-xl">
              <Briefcase className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Available Tasks</h2>
              <p className="text-gray-600 mt-1">
                {tasks.length} task{tasks.length !== 1 ? 's' : ''} available • {taskGroups.filter(g => g.canBeGrouped && g.tasks.length > 1).length} group opportunities
              </p>
            </div>
          </div>
          
          {/* Date Filter */}
          <div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
        </div>
      </div>

      {/* Task Groups (Multi-service orders) */}
      {taskGroups.filter(g => g.canBeGrouped && g.tasks.length > 1).length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Package className="h-5 w-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-900">
              🎯 Smart Group Opportunities
            </h3>
          </div>
          
          {taskGroups
            .filter(g => g.canBeGrouped && g.tasks.length > 1)
            .map(group => (
              <motion.div
                key={group.orderId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-xl p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-purple-600 rounded-lg">
                      <Package className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-bold text-lg text-gray-900">
                          {group.tasks.length} Related Services
                        </h4>
                        <span className="px-3 py-1 bg-purple-600 text-white text-xs font-semibold rounded-full">
                          GROUP DEAL
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Same location • {group.timeGap ? `${group.timeGap} min gap` : 'Back-to-back'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-2xl font-bold text-purple-600">
                      {formatCurrency(group.totalPayout)}
                    </p>
                    <p className="text-sm text-gray-600">Total Earnings</p>
                  </div>
                </div>

                {/* Task Details */}
                <div className="space-y-3 mb-4">
                  {group.tasks.map((task, index) => (
                    <div
                      key={task.taskId}
                      className="bg-white rounded-lg p-4 border border-purple-200"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center justify-center w-8 h-8 bg-purple-100 rounded-full text-purple-600 font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{task.serviceName}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                              <span className="flex items-center">
                                <Clock className="h-3 w-3 mr-1" />
                                {formatTime(task.estimatedStartTime)} - {formatTime(task.estimatedEndTime)}
                              </span>
                              <span className="flex items-center">
                                <Users className="h-3 w-3 mr-1" />
                                {task.quantity} {task.quantity === 1 ? 'person' : 'people'}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <p className="font-bold text-gray-900">{formatCurrency(task.payoutAmount)}</p>
                          <p className="text-xs text-gray-500">{task.serviceDuration} mins</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Address */}
                <div className="bg-white rounded-lg p-4 mb-4 border border-purple-200">
                  <div className="flex items-start space-x-2">
                    <MapPin className="h-5 w-5 text-purple-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-gray-900">{group.address.fullName}</p>
                      <p className="text-sm text-gray-600">{group.address.fullAddress}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        📞 {group.address.phone}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => handleAcceptTask(group.tasks[0].taskId, true)}
                    disabled={accepting !== null}
                    className="flex-1 bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:bg-gray-400 transition-colors flex items-center justify-center space-x-2"
                  >
                    {accepting === group.tasks[0].taskId ? (
                      <>
                        <Loader className="h-5 w-5 animate-spin" />
                        <span>Accepting...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-5 w-5" />
                        <span>Accept All ({group.tasks.length} tasks)</span>
                      </>
                    )}
                  </button>
                  
                  <button
                    className="px-6 py-3 border-2 border-purple-600 text-purple-600 rounded-lg font-semibold hover:bg-purple-50 transition-colors"
                  >
                    View Details
                  </button>
                </div>

                {/* Info Banner */}
                <div className="mt-4 bg-purple-100 border border-purple-300 rounded-lg p-3">
                  <p className="text-sm text-purple-900">
                    <AlertCircle className="h-4 w-4 inline mr-1" />
                    <strong>Optimize your schedule:</strong> Accepting all tasks maximizes earnings and minimizes travel time.
                  </p>
                </div>
              </motion.div>
            ))}
        </div>
      )}

      {/* Individual Tasks */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Individual Tasks</h3>
        
        {tasks.filter(task => {
          // Only show tasks that aren't part of a multi-service group
          const inGroup = taskGroups.some(g => 
            g.canBeGrouped && 
            g.tasks.length > 1 && 
            g.tasks.some(t => t.taskId === task.taskId)
          );
          return !inGroup;
        }).map(task => (
          <motion.div
            key={task.taskId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h4 className="font-bold text-lg text-gray-900">{task.serviceName}</h4>
                <p className="text-sm text-gray-600">{task.serviceCategory}</p>
              </div>
              
              <div className="text-right">
                <p className="text-2xl font-bold text-indigo-600">
                  {formatCurrency(task.payoutAmount)}
                </p>
                <p className="text-sm text-gray-600">Earnings</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Calendar className="h-4 w-4" />
                <span>{new Date(task.date).toLocaleDateString('en-IN')}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="h-4 w-4" />
                <span>{task.timeSlot} ({task.serviceDuration} mins)</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Users className="h-4 w-4" />
                <span>{task.quantity} {task.quantity === 1 ? 'person' : 'people'}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4" />
                <span>{task.address.city}</span>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-3 mb-4">
              <p className="text-sm font-medium text-gray-900">{task.customerName}</p>
              <p className="text-sm text-gray-600">{task.address.fullAddress}</p>
            </div>

            <button
              onClick={() => handleAcceptTask(task.taskId, false)}
              disabled={accepting !== null}
              className="w-full bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 transition-colors flex items-center justify-center space-x-2"
            >
              {accepting === task.taskId ? (
                <>
                  <Loader className="h-5 w-5 animate-spin" />
                  <span>Accepting...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="h-5 w-5" />
                  <span>Accept Task</span>
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
            </button>
          </motion.div>
        ))}
      </div>

      {tasks.length === 0 && (
        <div className="text-center py-12">
          <Briefcase className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No tasks available at the moment</p>
          <p className="text-sm text-gray-500 mt-2">Check back later for new opportunities</p>
        </div>
      )}
    </div>
  );
}
