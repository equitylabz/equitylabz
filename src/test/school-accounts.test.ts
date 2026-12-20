import { describe, expect, it, vi, beforeEach } from "vitest";
import { schoolAccess, requireRole, requireOwnedClass, studentAccountSchema, passwordChangeSchema, recoveryPasswordSchema } from "@/lib/school-accounts";
const { createUser, updateProfile } = vi.hoisted(()=>({createUser:vi.fn(),updateProfile:vi.fn()}));
vi.mock("@/integrations/supabase/client.server",()=>({supabaseAdmin:{auth:{admin:{createUser}},from:()=>({update:()=>({eq:updateProfile}),upsert:async()=>({error:null})})}}));
import { provisionStudent, changeSchoolPassword } from "@/lib/school-accounts.server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
const input={classId:"11111111-1111-4111-8111-111111111111",email:"learner@example.test",handle:"Learner_1",password:"Temporary-123"};
const client=(teacher=true,owner="teacher",passwordError:unknown=null)=>({
 rpc:vi.fn().mockResolvedValue({data:teacher,error:null}),
 from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{teacher_id:owner},error:null})})})}),
 auth:{getUser:async()=>({data:{user:{id:"student",email:input.email}},error:null}),signInWithPassword:vi.fn().mockResolvedValue({data:{session:{access_token:"test-access",refresh_token:"test-refresh"}},error:null}),updateUser:vi.fn().mockResolvedValue({error:passwordError})},
}) as unknown as SupabaseClient<Database>;
beforeEach(()=>{vi.clearAllMocks();createUser.mockResolvedValue({data:{user:{id:"new-student"}},error:null});updateProfile.mockResolvedValue({error:null});});
describe("School access rules",()=>{
 it("requires first password change even when a student role exists",()=>expect(schoolAccess(["student"],true)).toBe("password"));
 it("does not give teacher access to a pending request",()=>expect(schoolAccess([],false)).toBe("pending"));
 it("preserves current student and administrator access",()=>expect(schoolAccess(["student","admin"],false)).toBe("ready"));
 it("requires an administrator to review requests",()=>expect(()=>requireRole(["teacher"],"admin")).toThrow("Administrator"));
 it("requires approved teacher access for provisioning",()=>expect(()=>requireRole(["student"],"teacher")).toThrow("Approved teacher"));
 it("rejects a teacher's attempt to use another teacher's class",()=>expect(()=>requireOwnedClass("teacher","someone-else")).toThrow("own classes"));
 it("validates student email and temporary password",()=>expect(studentAccountSchema.safeParse({...input,email:"not-email",password:"short"}).success).toBe(false));
 it("requires a new password different from the temporary password",()=>expect(passwordChangeSchema.safeParse({currentPassword:input.password,password:input.password,confirmation:input.password}).success).toBe(false));
 it("requires matching new passwords",()=>expect(passwordChangeSchema.safeParse({currentPassword:input.password,password:"NewPassword-123",confirmation:"different"}).success).toBe(false));
 it("recovery uses a new password without requiring a current password",()=>expect(recoveryPasswordSchema.safeParse({password:"NewPassword-123",confirmation:"NewPassword-123"}).success).toBe(true));
});
describe("Trusted student provisioning",()=>{
 it("creates only a student in the owned class with server-controlled provisioning metadata",async()=>{
 await provisionStudent(client(),"teacher",input);
 expect(createUser).toHaveBeenCalledWith(expect.objectContaining({email:input.email,email_confirm:true,app_metadata:{provisioning_role:"student",class_id:input.classId}}));
 });
 it("blocks unapproved callers before account creation",async()=>{await expect(provisionStudent(client(false),"teacher",input)).rejects.toThrow("Approved teacher");expect(createUser).not.toHaveBeenCalled();});
 it("blocks competing class ownership before account creation",async()=>{await expect(provisionStudent(client(true,"other"),"teacher",input)).rejects.toThrow("own classes");expect(createUser).not.toHaveBeenCalled();});
 it("never overwrites an existing account when createUser rejects the email",async()=>{createUser.mockResolvedValue({data:{user:null},error:{message:"duplicate"}});await expect(provisionStudent(client(),"teacher",input)).rejects.toThrow("cannot be overwritten");expect(updateProfile).not.toHaveBeenCalled();});
});
describe("First-password completion",()=>{
 const change={currentPassword:input.password,password:"NewPassword-123",confirmation:"NewPassword-123"};
 it("keeps access locked if password update fails",async()=>{await expect(changeSchoolPassword(client(true,"teacher",{message:"failed"}),"student",change)).rejects.toThrow("could not be changed");expect(updateProfile).not.toHaveBeenCalled();});
 it("clears the requirement only after successful password change",async()=>{const c=client();await changeSchoolPassword(c,"student",change);expect(c.auth.updateUser).toHaveBeenCalledWith({password:change.password,current_password:change.currentPassword});expect(updateProfile).toHaveBeenCalledWith("id","student");});
 it("checks the current password before updating it",async()=>{const c=client();vi.mocked(c.auth.signInWithPassword).mockResolvedValue({data:{user:null,session:null},error:{message:"incorrect"}} as never);await expect(changeSchoolPassword(c,"student",change)).rejects.toThrow("current password is incorrect");expect(c.auth.updateUser).not.toHaveBeenCalled();expect(updateProfile).not.toHaveBeenCalled();});
});
