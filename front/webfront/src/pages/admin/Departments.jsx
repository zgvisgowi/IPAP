import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from "../../api/departments";
import { getApiErrorMessage } from "../../api/axios";
import { useAuthStore } from "../../store/authStore";
import DashboardShell from "../../components/layout/DashboardShell";
import { Spinner, ErrorAlert } from "../../components/ui/Feedback";



const departmentSchema = z.object({
  name: z.string().min(2, "სახელი სავალდებულოა"),
  description: z.string().optional(),
});


export default function Departments() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [apiError, setApiError] = useState("");

  // ---- მონაცემების ჩატვირთვა ----
  const { data: departments = [], isLoading, isError } = useQuery({
    queryKey: ["departments"],
    queryFn: getDepartments,
  });

  // ---- შექმნა/რედაქტირება ----
  const saveMutation = useMutation({
    mutationFn: (values) =>
      editingDept
        ? updateDepartment(editingDept.id, values)
        : createDepartment(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      closeModal();
    },
    onError: (error) => {
      setApiError(getApiErrorMessage(error, "შენახვა ვერ მოხერხდა"));
    },
  });

  // ---- წაშლა ----
  const deleteMutation = useMutation({
    mutationFn: deleteDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["departments"] });
      setDeleteConfirm(null);
    },
    onError: (error) => {
      setApiError(getApiErrorMessage(error, "წაშლა ვერ მოხერხდა"));
    },
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(departmentSchema),
  });

  const openCreateModal = () => {
    setEditingDept(null);
    reset({ name: "", description: "" });
    setApiError("");
    setIsModalOpen(true);
  };

  const openEditModal = (dept) => {
    setEditingDept(dept);
    reset({ name: dept.name, description: dept.description ?? "" });
    setApiError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingDept(null);
    setApiError("");
  };

  const onSubmit = (values) => {
    setApiError("");
    saveMutation.mutate(values);
  };

  return (
    <DashboardShell title="დეპარტამენტები" user={user}>
      {/* ---- Header ---- */}
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          სულ: <span className="font-semibold text-slate-700">{departments.length}</span>
        </p>
        <button onClick={openCreateModal} className="btn-primary">
          + ახალი დეპარტამენტი
        </button>
      </div>

      {/* ---- Loading ---- */}
      {isLoading && (
        <div className="flex justify-center py-12">
          <Spinner className="h-7 w-7 text-brand-600" />
        </div>
      )}

      {/* ---- Error ---- */}
      {isError && (
        <ErrorAlert message="დეპარტამენტების ჩატვირთვა ვერ მოხერხდა" />
      )}

      {/* ---- ცხრილი ---- */}
      {!isLoading && !isError && (
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">სახელი</th>
                <th className="px-4 py-3">აღწერა</th>
                <th className="px-4 py-3 text-right">მოქმედება</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {departments.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-slate-400">
                    დეპარტამენტები არ მოიძებნა
                  </td>
                </tr>
              ) : (
                departments.map((dept) => (
                  <tr key={dept.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {dept.name}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {dept.description ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => openEditModal(dept)}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                        >
                          რედაქტირება
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(dept)}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          წაშლა
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ---- შექმნა/რედაქტირება მოდალი ---- */}
      {isModalOpen && (
        <Modal
          title={editingDept ? "დეპარტამენტის რედაქტირება" : "ახალი დეპარტამენტი"}
          onClose={closeModal}
        >
          <ErrorAlert message={apiError} />
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <label htmlFor="name" className="field-label">სახელი</label>
              <input
                id="name"
                className={`field-input ${errors.name ? "field-input-error" : ""}`}
                {...register("name")}
              />
              {errors.name && <p className="field-error">{errors.name.message}</p>}
            </div>
            <div>
              <label htmlFor="description" className="field-label">
                აღწერა <span className="text-slate-400">(არასავალდებულო)</span>
              </label>
              <textarea
                id="description"
                rows={3}
                className="field-input resize-none"
                {...register("description")}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={closeModal} className="btn-secondary">
                გაუქმება
              </button>
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="btn-primary"
              >
                {saveMutation.isPending ? <Spinner /> : "შენახვა"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ---- წაშლის დადასტურება ---- */}
      {deleteConfirm && (
        <Modal title="დეპარტამენტის წაშლა" onClose={() => setDeleteConfirm(null)}>
          <p className="mb-6 text-sm text-slate-600">
            დარწმუნებული ხართ, რომ გსურთ წაშლა?{" "}
            <span className="font-semibold text-slate-800">
              {deleteConfirm.name}
            </span>
          </p>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setDeleteConfirm(null)}
              className="btn-secondary"
            >
              გაუქმება
            </button>
            <button
              onClick={() => deleteMutation.mutate(deleteConfirm.id)}
              disabled={deleteMutation.isPending}
              className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {deleteMutation.isPending ? <Spinner /> : "წაშლა"}
            </button>
          </div>
        </Modal>
      )}
    </DashboardShell>
  );
}
function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-800">{title}</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
