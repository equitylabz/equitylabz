import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
const { createUser, sendEmail, update, single, roles }=vi.hoisted(()=>({createUser:vi.fn(),sendEmail:vi.fn(),update:vi.fn(),single:vi.fn(),roles:vi.fn()}));
vi.mock("@/integrations/supabase/client.server",()=>({supabaseAdmin:{auth:{admin:{createUser},resetPasswordForEmail:sendEmail},from:(table:string)=>({
 select:()=>({eq:()=>table==="user_roles"?roles():{single}}),
 update:(data:unknown)=>{update(data);return {eq:async()=>({error:null})};},
})}}));
import { reviewRequest } from "@/lib/school-accounts.server";
const request={id:"req",email:"teacher@example.test",handle:"Teacher_1",user_id:null};
function caller(admin=true,claimed=true){return {rpc:vi.fn().mockImplementation((name:string)=>Promise.resolve({data:name==="has_role"?admin:name==="decide_teacher_request"?claimed:null,error:null}))} as unknown as SupabaseClient<Database>;}
beforeEach(()=>{vi.clearAllMocks();single.mockResolvedValue({data:request,error:null});roles.mockResolvedValue({data:[],error:null});createUser.mockResolvedValue({data:{user:{id:"new-teacher"}},error:null});sendEmail.mockResolvedValue({error:null});});
describe("Administrator teacher decisions",()=>{
 it("blocks ordinary teachers from reviewing a request before privileged calls",async()=>{await expect(reviewRequest(caller(false),"teacher",{id:"req",approve:true})).rejects.toThrow("Administrator");expect(createUser).not.toHaveBeenCalled();expect(sendEmail).not.toHaveBeenCalled();});
 it("does not repeat account creation or email for an already reviewed request",async()=>{expect(await reviewRequest(caller(true,false),"admin",{id:"req",approve:true})).toEqual({decided:false,emailSent:false});expect(createUser).not.toHaveBeenCalled();expect(sendEmail).not.toHaveBeenCalled();});
 it("declines without creating an account or granting a role",async()=>{const c=caller();await reviewRequest(c,"admin",{id:"req",approve:false});expect(createUser).not.toHaveBeenCalled();expect(sendEmail).not.toHaveBeenCalled();expect(c.rpc).not.toHaveBeenCalledWith("grant_teacher_role",expect.anything());});
 it("creates an approved teacher only after the administrator claims the request",async()=>{const c=caller();const result=await reviewRequest(c,"admin",{id:"req",approve:true});expect(result.emailSent).toBe(true);expect(c.rpc).toHaveBeenCalledWith("decide_teacher_request",{_request:"req",_approve:true});expect(createUser).toHaveBeenCalledWith(expect.objectContaining({email:request.email,app_metadata:{provisioning_role:"teacher"}}));expect(c.rpc).toHaveBeenCalledWith("grant_teacher_role",{_user_id:"new-teacher"});expect(sendEmail).toHaveBeenCalledWith(request.email,{redirectTo:"https://app.equitylabz.com.au/reset-password"});expect(update).toHaveBeenCalledWith({status:"approved",setup_status:"sent"});});
 it("records email failure rather than claiming setup succeeded",async()=>{sendEmail.mockResolvedValue({error:{message:"unavailable"}});const result=await reviewRequest(caller(),"admin",{id:"req",approve:true});expect(result.emailSent).toBe(false);expect(update).toHaveBeenCalledWith({status:"approved",setup_status:"failed"});});
 it("refuses to convert an existing learner account",async()=>{single.mockResolvedValue({data:{...request,user_id:"learner"},error:null});roles.mockResolvedValue({data:[{role:"student"}],error:null});const c=caller();await expect(reviewRequest(c,"admin",{id:"req",approve:true})).rejects.toThrow("cannot be converted");expect(c.rpc).not.toHaveBeenCalledWith("grant_teacher_role",expect.anything());expect(sendEmail).not.toHaveBeenCalled();});
});
