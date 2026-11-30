import { TestBed } from '@angular/core/testing';
import { page } from 'vitest/browser';
import { appConfig } from './app.config';
import { UserFormComponent } from './user-form.component';

describe('UserFormComponent', () => {
  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: appConfig.providers,
    });
    TestBed.createComponent(UserFormComponent);
  });

  it('disables submit button initially in add mode when required fields are empty', async () => {
    const submitButton = page.getByRole('button', { name: /^add$/i });
    await expect.element(submitButton).toBeDisabled();
  });

  it('shows Firstname is required when firstname is touched and empty', async () => {
    await page.getByLabelText(/firstname/i).click();
    await page.getByLabelText(/lastname/i).click();

    await expect
      .element(page.getByText('Firstname is required'))
      .toBeInTheDocument();
  });

  it('shows Lastname is required when lastname is touched and empty', async () => {
    await page.getByLabelText(/lastname/i).click();
    await page.getByLabelText(/age/i).click();

    await expect
      .element(page.getByText('Lastname is required'))
      .toBeInTheDocument();
  });

  it('shows Age must be positive when age is negative and blurred', async () => {
    await page.getByLabelText(/firstname/i).fill('Jane');
    await page.getByLabelText(/lastname/i).fill('Doe');
    await page.getByLabelText(/age/i).fill('-1');
    await page.getByLabelText(/grade/i).click();

    await expect
      .element(page.getByText('Age must be positive'))
      .toBeInTheDocument();
    await expect
      .element(page.getByRole('button', { name: /^add$/i }))
      .toBeDisabled();
  });

  it('enables submit button when all fields are valid', async () => {
    await page.getByLabelText(/firstname/i).fill('Jane');
    await page.getByLabelText(/lastname/i).fill('Doe');
    await page.getByLabelText(/age/i).fill('25');
    await page.getByLabelText(/grade/i).fill('9');

    await expect
      .element(page.getByRole('button', { name: /^add$/i }))
      .toBeEnabled();
  });
});
