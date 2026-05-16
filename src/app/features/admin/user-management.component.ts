import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { AdminService } from '../../core/services/admin.service';
@Component({
  selector: 'app-user-management', imports: [AsyncPipe],
  template: `<section class="section-card p-4"><h1 class="h3 mb-3">User management</h1><div class="table-responsive"><table class="table dark-table align-middle"><thead><tr><th>Email</th><th>Confirmed</th><th>Suspended</th><th>Actions</th></tr></thead><tbody>@for (user of users$ | async; track user.id) { <tr><td>{{ user.email }}</td><td>{{ user.emailConfirmed }}</td><td>{{ user.isSuspended }}</td><td>@if (!user.emailConfirmed) { <button class="btn btn-sm btn-outline-success me-2" (click)="pendingAction={id:user.id,type:'activate',next:true}">Activate</button> }<button class="btn btn-sm btn-outline-warning me-2" (click)="pendingAction={id:user.id,type:'suspend',next:!user.isSuspended}">{{ user.isSuspended ? 'Unsuspend' : 'Suspend' }}</button><button class="btn btn-sm btn-outline-danger" (click)="pendingAction={id:user.id,type:'delete',next:false}">Soft delete</button></td></tr> }</tbody></table></div></section>@if (pendingAction) { <div class="modal-backdrop"><div class="confirm-card"><h2 class="h5">Confirm action</h2><p class="text-secondary">Are you sure you want to {{ actionLabel }}?</p><div class="d-flex gap-2 justify-content-end"><button class="btn btn-outline-dark" (click)="pendingAction=null">Cancel</button><button class="btn btn-danger" (click)="confirm()">Confirm</button></div></div></div> }`,
  styles: [`.dark-table{--bs-table-bg:transparent;--bs-table-color:var(--ink);--bs-table-border-color:var(--line)}.modal-backdrop{align-items:center;background:rgba(2,6,23,.72);display:flex;inset:0;justify-content:center;position:fixed;z-index:3000}.confirm-card{background:#0f172a;border:1px solid var(--line);border-radius:.6rem;max-width:390px;padding:1.25rem;width:calc(100% - 2rem)}`],
})
export class UserManagementComponent {
  private readonly admin=inject(AdminService);
  users$=this.admin.getUsers();
  pendingAction:{id:number;type:'activate'|'suspend'|'delete';next:boolean}|null=null;
  get actionLabel(): string { const a=this.pendingAction; if(!a) return 'continue'; return a.type==='delete'?'soft delete this user':a.type==='activate'?'activate this account':(a.next?'suspend this user':'unsuspend this user'); }
  confirm():void{const a=this.pendingAction;if(!a)return; const request=a.type==='delete'?this.admin.deleteUser(a.id):a.type==='activate'?this.admin.activateUser(a.id):this.admin.suspendUser(a.id,a.next); request.subscribe(()=>{this.pendingAction=null;this.users$=this.admin.getUsers();});}
}
