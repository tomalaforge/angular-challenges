import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  linkedSignal,
  untracked,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  form,
  FormField,
  FormRoot,
  min,
  required,
} from '@angular/forms/signals';
import { Router } from '@angular/router';
import { firstValueFrom, of } from 'rxjs';
import { FakeBackendService } from './fake-backend.service';
import { User } from './user.model';

@Component({
  selector: 'app-user-form',
  imports: [FormRoot, FormField],
  template: `
    <div class="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
      <h2 class="mb-4 text-xl font-semibold text-gray-800">
        {{ id() ? 'Edit User' : 'Add New User' }}
      </h2>
      @if (id() && userResource.isLoading()) {
        <div class="flex h-32 items-center justify-center">
          <div
            class="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
        </div>
      } @else {
        <form [formRoot]="userForm" class="space-y-4">
          <div>
            <label
              for="firstname"
              class="block text-sm font-medium text-gray-700">
              Firstname
            </label>
            <input
              id="firstname"
              type="text"
              [formField]="userForm.firstname"
              class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm" />
            @if (
              userForm.firstname().invalid() && userForm.firstname().touched()
            ) {
              @for (error of userForm.firstname().errors(); track error.kind) {
                <p class="mt-1 text-xs text-red-500">{{ error.message }}</p>
              }
            }
          </div>
          <div>
            <label
              for="lastname"
              class="block text-sm font-medium text-gray-700">
              Lastname
            </label>
            <input
              id="lastname"
              type="text"
              [formField]="userForm.lastname"
              class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm" />
            @if (
              userForm.lastname().invalid() && userForm.lastname().touched()
            ) {
              @for (error of userForm.lastname().errors(); track error.kind) {
                <p class="mt-1 text-xs text-red-500">{{ error.message }}</p>
              }
            }
          </div>
          <div>
            <label for="age" class="block text-sm font-medium text-gray-700">
              Age
            </label>
            <input
              id="age"
              type="number"
              [formField]="userForm.age"
              class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm" />
            @if (userForm.age().invalid() && userForm.age().touched()) {
              @for (error of userForm.age().errors(); track error.kind) {
                <p class="mt-1 text-xs text-red-500">{{ error.message }}</p>
              }
            }
          </div>
          <div>
            <label for="grade" class="block text-sm font-medium text-gray-700">
              Grade
            </label>
            <input
              id="grade"
              type="number"
              [formField]="userForm.grade"
              class="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm" />
          </div>
          <div class="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              (click)="onCancel()"
              class="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
              Cancel
            </button>
            <button
              type="submit"
              [disabled]="userForm().invalid() || userForm().submitting()"
              class="rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50">
              {{ id() ? 'Update' : 'Add' }}
            </button>
          </div>
        </form>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserFormComponent {
  private backend = inject(FakeBackendService);
  private router = inject(Router);

  private readonly defaultUser: Omit<User, 'id'> = {
    firstname: '',
    lastname: '',
    age: 0,
    grade: 0,
  };

  id = input<string>();

  userResource = rxResource({
    params: () => ({ id: this.id() }),
    stream: ({ params: { id } }) => {
      return id ? this.backend.getUser(Number(id)) : of(undefined);
    },
    defaultValue: undefined,
  });

  userModel = linkedSignal<Omit<User, 'id'>>(() => {
    const user = this.userResource.value();
    if (user) {
      return {
        firstname: user.firstname,
        lastname: user.lastname,
        age: user.age,
        grade: user.grade,
      };
    }
    return { ...this.defaultUser };
  });

  userForm = form(
    this.userModel,
    (schemaPath) => {
      required(schemaPath.firstname, { message: 'Firstname is required' });
      required(schemaPath.lastname, { message: 'Lastname is required' });
      required(schemaPath.age, { message: 'Age must be positive' });
      min(schemaPath.age, 0, { message: 'Age must be positive' });
      required(schemaPath.grade);
    },
    {
      submission: {
        action: async () => {
          const userValue = this.userResource.value();
          const formValue = this.userForm().value();
          const obs = userValue
            ? this.backend.updateUser({
                ...formValue,
                id: userValue.id,
              })
            : this.backend.addUser(formValue);

          await firstValueFrom(obs);
          await this.router.navigate(['/']);
        },
      },
    },
  );

  constructor() {
    effect(() => {
      this.userResource.value();
      untracked(() => this.userForm().reset());
    });
  }

  onCancel(): void {
    this.router.navigate(['/']);
  }
}
