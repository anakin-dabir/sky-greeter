import { Input, ThemeButton } from "../components";
import { emailRule, requiredValidation, useFormValidation } from "../rhf";
import { Controller } from "react-hook-form";
import logo from "../assets/logo/logo-light-bg-v2.svg";
import { callApi } from "../utils";
import { useLoginMutation } from "../api";
import { Link } from "react-router";

/**
 * @param {{
 * authRole: string,
 * heading: string
 * }} props
 * @returns
 */
export function Login({ authRole, heading }) {
  const [login] = useLoginMutation();
  const { control, handleSubmit, isSubmitting, reset } = useFormValidation({
    defaultValues: { email: "", password: "" },
    onSubmit: async (data) => {
      await callApi(
        login,
        { role: authRole, ...data },
        {
          success: "User Logged in successfully",
          error: "Invalid Credentials, Try Again",
        },
        () => {
          reset();
        },
      );
    },
  });

  return (
    <div className="bg-white-background w-full h-screen flex items-center justify-center">
      <div className="rounded-xl bg-white shadow-lg px-4 xs:px-7 py-12 flex flex-col gap-8 w-[400px] max-xs:mx-2 max-xs:max-w-[400px] xs:w-[460px]">
        <div className="flex flex-col gap-2 items-center">
          <img src={logo} alt="WorldwideGreeter" className="w-36 h-[35px]" />
          <div className="flex flex-col w-full text-center items-center">
            <div className="text-2xl font-bold text-gray-700">{heading}</div>
            <div className="text-gray-600">
              Please Enter Your Credentials to log in
            </div>
          </div>
        </div>

        <div className="flex flex-col w-full gap-5">
          <Controller
            control={control}
            name="email"
            rules={emailRule}
            render={({ field: { value, onChange }, fieldState: { error } }) => {
              return (
                <Input
                  value={value}
                  onChange={onChange}
                  error={!!error}
                  errorMessage={error?.message}
                  label="Email"
                  isRequired
                  type="email"
                  placeholder="Enter email"
                />
              );
            }}
          />
          <Controller
            control={control}
            name="password"
            rules={requiredValidation("Password")}
            render={({ field: { value, onChange }, fieldState: { error } }) => {
              return (
                <Input
                  name="password"
                  value={value}
                  onChange={onChange}
                  error={!!error}
                  errorMessage={error?.message}
                  label="Password"
                  isRequired
                  type="password"
                  password
                  placeholder="Enter password"
                />
              );
            }}
          />

          <div className="flex flex-col gap-3">
            <Link
              to="/forgot-password"
              className="text-sm text-secondary hover:underline font-medium self-end"
            >
              Forgot Password?
            </Link>
            <ThemeButton
              loading={isSubmitting}
              onClick={handleSubmit}
              size="lg"
            >
              Login
            </ThemeButton>
          </div>
        </div>
      </div>
    </div>
  );
}

// The correct login page:

// import { Input, ThemeButton } from "../components";
// import { emailRule, requiredValidation, useFormValidation } from "../rhf";
// import { Controller } from "react-hook-form";
// import logo from "../assets/logo/logo-light-bg-v2.svg";
// import { callApi } from "../utils";
// import { useLoginMutation } from "../api";
// import { Link } from "react-router";

// /**
//  * @param {{
//  * authRole: string,
//  * heading: string
//  * }} props
//  * @returns
//  */
// export function Login({ authRole, heading }) {
//   const [login] = useLoginMutation();
//   const { control, handleSubmit, isSubmitting, reset } = useFormValidation({
//     defaultValues: { email: "", password: "" },
//     onSubmit: async data => {
//       await callApi(login, { role: authRole, ...data }, { success: "User Logged in successfully", error: "Invalid Credentials, Try Again" }, () => {
//         reset();
//       });
//     },
//   });

//   return (
//     <div className="bg-white-background w-full h-screen flex items-center justify-center">
//       <div className="rounded-xl bg-white shadow-lg px-4 xs:px-7 py-12 flex flex-col gap-8 w-[400px] max-xs:mx-2 max-xs:max-w-[400px] xs:w-[460px]">
//           <div className="flex flex-col gap-2 items-center">
//           <img src={logo} alt="WorldwideGreeter" className="w-36 h-[35px]" />
//           <div className="flex flex-col w-full text-center items-center">
//             <div className="text-2xl font-bold text-gray-700">{heading}</div>
//               <div className="text-gray-600">Airport Concierge Service Dashboard</div>
//           </div>
//         </div>

//         <div className="flex flex-col w-full gap-6">
//           <div className="flex flex-col gap-2">
//             <label className="text-gray-600 text-[15px] font-medium">
//               Select User <span className="text-red-500">*</span>
//             </label>
//             <select
//               className="w-full h-12 rounded-xl border-none ring ring-default-200 bg-white text-gray-700 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
//               defaultValue="Superadmin"
//             >
//               <option value="Superadmin">Superadmin</option>
//             </select>
//           </div>

//           <Controller
//             control={control}
//             name="email"
//             rules={emailRule}
//             render={({ field: { value, onChange }, fieldState: { error } }) => {
//               return (
//                 <Input
//                   value={value}
//                   onChange={onChange}
//                   error={!!error}
//                   errorMessage={error?.message}
//                   label="Username/email"
//                   isRequired
//                   type="email"
//                   placeholder="example@gmail.com"
//                 />
//               );
//             }}
//           />
//           <Controller
//             control={control}
//             name="password"
//             rules={requiredValidation("Password")}
//             render={({ field: { value, onChange }, fieldState: { error } }) => {
//               return (
//                 <Input
//                   name="password"
//                   value={value}
//                   onChange={onChange}
//                   error={!!error}
//                   errorMessage={error?.message}
//                   label="Password"
//                   isRequired
//                   type="password"
//                   password
//                   placeholder="enter your password"
//                 />
//               );
//             }}
//           />

//           <div className="flex flex-col gap-3">
//             <Link to="/forgot-password" className="text-sm text-secondary hover:underline font-medium self-end">
//               Forgot Password?
//             </Link>
//             <ThemeButton loading={isSubmitting} onClick={handleSubmit} size="lg">
//               Login
//             </ThemeButton>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
