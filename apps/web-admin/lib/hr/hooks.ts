'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type {
  CreateAssignmentPayload,
  CreateEmployeePayload,
  CreateLeavePayload,
  CreatePositionPayload,
  EmployeeFilters,
  LeaveFilters,
  PositionFilters,
  UpdateEmployeePayload,
} from './api';
import { hrMockAdapter } from './mock-adapter';
import { hrQueryKeys } from './query-keys';

export const useEmployees = (filters?: EmployeeFilters) =>
  useQuery({
    queryKey: [...hrQueryKeys.employees, filters],
    queryFn: () => hrMockAdapter.listEmployees(filters),
  });

export const useEmployee = (id: string) =>
  useQuery({
    queryKey: hrQueryKeys.employee(id),
    queryFn: () => hrMockAdapter.getEmployee(id),
  });

export const useCreateEmployee = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateEmployeePayload) => hrMockAdapter.createEmployee(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: hrQueryKeys.employees });
    },
  });
};

export const useUpdateEmployee = (employeeId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateEmployeePayload) => hrMockAdapter.updateEmployee(employeeId, payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: hrQueryKeys.employees }),
        queryClient.invalidateQueries({ queryKey: hrQueryKeys.employee(employeeId) }),
      ]);
    },
  });
};

export const usePositions = (filters?: PositionFilters) =>
  useQuery({
    queryKey: [...hrQueryKeys.positions, filters],
    queryFn: () => hrMockAdapter.listPositions(filters),
  });

export const useCreatePosition = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePositionPayload) => hrMockAdapter.createPosition(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: hrQueryKeys.positions });
    },
  });
};

export const useAssignments = (employeeId?: string) =>
  useQuery({
    queryKey: [...hrQueryKeys.assignments, employeeId],
    queryFn: () => hrMockAdapter.listAssignments({ employeeId }),
  });

export const useCreateAssignment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAssignmentPayload) => hrMockAdapter.createAssignment(payload),
    onSuccess: async (_, payload) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: hrQueryKeys.assignments }),
        queryClient.invalidateQueries({ queryKey: hrQueryKeys.employees }),
        queryClient.invalidateQueries({ queryKey: hrQueryKeys.employee(payload.employeeId) }),
      ]);
    },
  });
};

export const useAttendanceOverview = () =>
  useQuery({
    queryKey: hrQueryKeys.attendance,
    queryFn: () => hrMockAdapter.getAttendanceOverview(),
  });

export const useCheckIn = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (employeeId: string) => hrMockAdapter.checkIn(employeeId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: hrQueryKeys.attendance });
    },
  });
};

export const useCheckOut = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (employeeId: string) => hrMockAdapter.checkOut(employeeId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: hrQueryKeys.attendance });
    },
  });
};

export const useLeaveRequests = (filters?: LeaveFilters) =>
  useQuery({
    queryKey: [...hrQueryKeys.leaveRequests, filters],
    queryFn: () => hrMockAdapter.listLeaveRequests(filters),
  });

export const useCreateLeaveRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateLeavePayload) => hrMockAdapter.createLeaveRequest(payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: hrQueryKeys.leaveRequests });
    },
  });
};

export const useApproveLeaveRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => hrMockAdapter.approveLeaveRequest(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: hrQueryKeys.leaveRequests });
    },
  });
};

export const useLeaveTypes = () =>
  useQuery({
    queryKey: hrQueryKeys.leaveTypes,
    queryFn: () => hrMockAdapter.listLeaveTypes(),
  });

export const useLeaveBalances = () =>
  useQuery({
    queryKey: hrQueryKeys.leaveBalances,
    queryFn: () => hrMockAdapter.listLeaveBalances(),
  });

export const useOrgHierarchy = () =>
  useQuery({
    queryKey: hrQueryKeys.orgHierarchy,
    queryFn: () => hrMockAdapter.getOrgHierarchy(),
  });

export const usePerformanceReviews = () =>
  useQuery({
    queryKey: hrQueryKeys.performanceReviews,
    queryFn: () => hrMockAdapter.listPerformanceReviews(),
  });
