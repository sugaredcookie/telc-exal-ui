import { useState, useEffect } from "react";
import { useApiUpdate } from "../../services/api/useApiUpdate";
import { API_ENDPOINTS } from "../../store/apiEndpoints";
import apiClient from "../../services/api/axios";
import toast from "react-hot-toast";
import { getErrorMessageFromAxiom, getErrorMessageFromAxios } from "../../services/api/errorParser";
import { Pencil, Trash2 } from "lucide-react";
import PasswordModal from "../../components/PasswordModal";
import { Eye, EyeOff } from "lucide-react";
import DataTable from "../../components/DataTable";

// ---------------- ZOD + REACT HOOK FORM ----------------
import { get, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef } from "react";
import { getTokenByType, setToken } from "../../services/auth/tokenService";

// ZOD SCHEMA
const userSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").max(50, "Username can't exceed 50 characters"),
  // password: z.string().min(8, "Password must be at least 8 characters including Uppercase, Lowercase, Number, and Special Character"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters including Uppercase, Lowercase, Number, and Special Character")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/\d/, "Password must contain at least one number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character")
    .max(20, "Password must not exceed 20 characters"),

  role: z
    .string()
    .trim()
    .min(1, "Role is required")                 // blank field
    .min(3, "At least 3 characters required")   // 1–2 characters
    .max(50, "Role can't exceed 50 characters"),// > 50 characters

  firstName: z.string().min(1, "First name is required").min(2, "First name must be at least 2 characters").max(50, "First name can't exceed 50 characters"),
  lastName: z.string().min(1, "Last name is required").min(2, "Last name must be at least 2 characters").max(50, "Last name can't exceed 50 characters"),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Enter a valid email address")
    .max(100, "Email can't exceed 100 characters"),
});

type UserFormType = z.infer<typeof userSchema>;
// -------------------------------------------------------

export default function AdminUserRegister() {

  const { update, isLoading } = useApiUpdate<Record<string, unknown>>();

  const [registeredUsers, setRegisteredUsers] = useState<any[]>([]);
  const [editingUser, setEditingUser] = useState<any | null>(null);

  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [modalAction, setModalAction] = useState<"edit" | "delete" | null>(null);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Pagination states
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const topRef = useRef<HTMLDivElement | null>(null);

  // ------------------ LOAD ALL USERS ------------------
  const loadAllUsers = async () => {
    setIsLoadingUsers(true);
    try {
      const res = await apiClient.get(API_ENDPOINTS.getAllUsersList); // fetch all
      setRegisteredUsers(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  useEffect(() => {
    const fetchdataforpagination = async () => {
      const response = await update({
        endpoint: `${API_ENDPOINTS.getAllUsersList}?page=${currentPage}&pageSize=${pageSize}&search=${searchTerm}`,
        method: "get",
      }) as any;
      setRegisteredUsers(response.data);
      setTotalPages(response.totalPages);
    }
    fetchdataforpagination();

  }, [searchTerm, currentPage])


  // -------------------------
  // FILTER USERS BY SEARCH TERM
  // -------------------------

  const filterUsers = (users: any[], query: string) => {
    if (!query) return users; // if search empty, return all

    const lowerQuery = query.toLowerCase();

    return users.filter((user) => {
      return (
        user.username?.toLowerCase().includes(lowerQuery) ||
        user.email?.toLowerCase().includes(lowerQuery) ||
        user.role?.toLowerCase().includes(lowerQuery)
      );
    });
  };

  // Reset to page 1 when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // ------------------ REACT HOOK FORM --------------------
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<UserFormType>({
    resolver: zodResolver(userSchema),
  });

  // ------------- FETCH USERS -------------
  // const loadUsers = async () => {
  //   setIsLoadingUsers(true);
  //   try {
  //     const params = {
  //       page: currentPage,
  //       pageSize,
  //       search: searchTerm,
  //     };
  //     const res = await apiClient.get(API_ENDPOINTS.getAllUsersList, { params });
  //     console.log("all", res.data.data);
  //     setRegisteredUsers(res.data.data);
  //     setTotalPages(res.data.totalPages);
  //   } catch (err) {
  //     console.error(err);
  //   } finally {
  //     setIsLoadingUsers(false);
  //   }
  // };

  // useEffect(() => {
  //   loadUsers();
  // }, [currentPage, searchTerm]);

  // ------------- SET FORM WHEN EDITING -------------
  useEffect(() => {
    if (editingUser) {
      console.log("Editing user:", editingUser);
      reset({
        username: editingUser.username,
        password: editingUser.password,
        role: editingUser.role,
        firstName: editingUser.firstName,
        lastName: editingUser.lastName,
        email: editingUser.email,
      });
    } else {
      reset({
        username: "",
        password: "",
        role: "",
        firstName: "",
        lastName: "",
        email: "",
      });
    }
  }, [editingUser, reset]);

  // ---------------- VERIFY PASSWORD BEFORE ACTION ----------------
  const verifyPassword = async (password: string) => {
    try {
      const res = await update({
        endpoint: API_ENDPOINTS.verifyPassword,
        method: "post",
        data: {
          userId: selectedUser.adminUserId,
          oldPassword: password,
        },
      });

      if (res?.status === 200) return true;
      return false;
    } catch (err: any) {
      if (err?.response?.status === 400) return false;
      return false;
    }
  };

  const handlePasswordSubmit = async (password: string) => {
    const valid = await verifyPassword(password);

    if (!valid) {
      toast.error("Please enter correct password.");
      return;
    }

    setShowPasswordModal(false);

    if (modalAction === "edit") setEditingUser(selectedUser);
    else if (modalAction === "delete") deleteUserConfirmed(selectedUser.adminUserId);
  };

  // ------------- DELETE CONFIRMED -------------
  const deleteUserConfirmed = async (id: string) => {
    try {
      const res = await update({
        endpoint: `${API_ENDPOINTS.deleteUser}/${id}`,
        method: "delete",
      });
      if (res) {
        toast.success("Admin user deleted successfully!");
        // loadUsers();
        loadAllUsers();

      }
    } catch {
      toast.error("Failed to delete user");
    }
  };

  // ------------- OPEN PASSWORD MODAL -------------
  const requestAction = (user: any, action: "edit" | "delete") => {
    setTimeout(() => {
      topRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 0);
    setSelectedUser(user);
    setModalAction(action);
    setShowPasswordModal(true);
  };

  // ------------- SUBMIT FORM -------------
  const onSubmit = async (formValues: UserFormType) => {
    console.log("formdata : ", formValues);
    try {
      let res;
      if (editingUser) {
        res = await update({
          endpoint: `${API_ENDPOINTS.updateUser}/${editingUser.adminUserId}`,
          method: "put",
          data: {
            ...formValues,
            NewPassword: formValues.password
          },
        });
        console.log(" 1️⃣ response:", res);
        if (res?.message === "User updated successfully") {
          const fullName = `${formValues.firstName} ${formValues.lastName}`.trim();
          const token = getTokenByType("admin");
          const loggeduserId = localStorage.getItem("user");
          if (res.adminUserId === loggeduserId) {
            if (token) {
              setToken(token, "admin", {
                admin_name: fullName,
              });
            }
          }
          toast.success("Admin user updated successfully!");
          window.location.reload();
        }
      } else {
        res = await update({
          endpoint: API_ENDPOINTS.adminregister,
          method: "post",
          data: formValues,
        });
        toast.success("Admin user created successfully!");
      }

      if (res) {
        // loadUsers();
        loadAllUsers();
        setEditingUser(null);
        reset();
      }
    } catch (err) {
      const errorMessage = getErrorMessageFromAxiom(err);
      toast.error(errorMessage);
      // toast.error(getErrorMessageFromAxios(err));
    }
  };

  // -------------------- UI --------------------
  const renderInput = (
    name: keyof UserFormType,
    label: string,
    type = "text"
  ) => (
    <div className="relative w-full">
      <input
        type={type === "password" && showPassword ? "text" : type}
        {...register(name)}
        className="w-full px-4 py-3 pt-6 pb-2 border rounded-xl bg-white shadow-sm
      focus:ring-2 focus:ring-[#A81411] transition text-black pr-10"
      />

      <label className="absolute left-4 top-1 text-xs text-[#7E0F0D] pointer-events-none">
        {label}
      </label>

      {type === "password" && (
        <div
          className="absolute right-3 top-3 cursor-pointer text-gray-600"
          onClick={() => setShowPassword((prev) => !prev)}
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </div>
      )}

      {errors[name] && (
        <p className="text-red-600 text-sm mt-1">{errors[name]?.message}</p>
      )}
    </div>
  );


  return (
    <div ref={topRef} className="min-h-screen w-full bg-gradient-to-b from-[#FCEAEA] to-white p-8">

      {showPasswordModal && (
        <PasswordModal
          onClose={() => setShowPasswordModal(false)}
          onSubmit={handlePasswordSubmit}
        />
      )}

      <h1 className="text-4xl font-bold text-[#A81411] mb-8 text-center">
        {editingUser ? "EDIT USER" : "CREATE ADMIN USER"}
      </h1>

      <div className="max-w-8xl mx-auto flex flex-col gap-10">

        {/* FORM */}
        <div className="bg-white rounded-2xl p-8 shadow-xl border border-[#A81411]/30">
          <h2 className="text-2xl font-bold text-[#7E0F0D] mb-6">
            {editingUser ? "Update User Details" : "Admin User Details"}
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {renderInput("username", "Username")}
              {renderInput("password", "Password", "password")}
              {renderInput("firstName", "First Name")}
              {renderInput("lastName", "Last Name")}
              {renderInput("email", "Email")}
              {renderInput("role", "Role")}
            </div>
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-[#A81411] text-white py-3 rounded-xl shadow-lg"
              >
                {editingUser ? "Update User" : "Create Admin User"}
              </button>
              <button
                type="button"
                onClick={() => {
                  reset({
                    username: "",
                    password: "",
                    firstName: "",
                    lastName: "",
                    email: "",
                    role: "",
                  });
                  setEditingUser(null);
                }}
                className="flex-1 bg-gray-500 text-white py-3 rounded-xl shadow-lg hover:bg-gray-600"
              >
                Clear
              </button>
            </div>

            {editingUser && (
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="w-full mt-2 bg-gray-400 text-white py-3 rounded-xl"
              >
                Cancel Edit
              </button>
            )}
          </form>
        </div>

        {/* TABLE */}
        <div className="bg-white rounded-2xl p-8 shadow-xl border border-[#A81411]/30">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-[#7E0F0D]">Registered Users</h2>
          </div>

          <DataTable
            data={filterUsers(registeredUsers, searchTerm)}
            keyField="adminUserId"
            columns={[
              { key: "username", header: "Username", align: "center" },
              { key: "email", header: "Email", align: "center" },
              { key: "role", header: "Role", align: "center" },
            ]}
            actions={[
              {
                variant: "edit",
                onClick: (user) => requestAction(user, "edit"),
                label: "Edit",
              },
              {
                variant: "delete",
                onClick: (user) => requestAction(user, "delete"),
                label: "Delete",
              },
            ]}
            searchable={true}
            searchValue={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Search users..."
            showPagination={true}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            emptyMessage="No users found"
          />
        </div>
      </div>
    </div>
  );
}
