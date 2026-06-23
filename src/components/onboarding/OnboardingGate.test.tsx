/**
 * @jest-environment jsdom
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { STORAGE_KEY, serializeProfile } from '@/lib/profile';
import { OnboardingGate } from './OnboardingGate';

afterEach(() => {
  localStorage.clear();
});

describe('OnboardingGate', () => {
  it('shows the onboarding form on first visit (no stored profile)', async () => {
    render(<OnboardingGate />);

    await waitFor(() => expect(screen.getByLabelText('생일')).toBeInTheDocument());
    expect(screen.queryByText('수정하기')).not.toBeInTheDocument();
  });

  it('shows a summary with the derived zodiac when a profile is stored', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      serializeProfile({ birthday: '1988-12-22', jobGroup: 'designer' }),
    );
    render(<OnboardingGate />);

    // 1988-12-22 → 염소자리, 직업군 디자이너.
    await waitFor(() => expect(screen.getByText('염소자리')).toBeInTheDocument());
    expect(screen.getByText(/디자이너/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '수정하기' })).toBeInTheDocument();
  });

  it('switches to an editable form when "수정하기" is clicked', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      serializeProfile({ birthday: '1995-07-15', jobGroup: 'planner' }),
    );
    render(<OnboardingGate />);

    await userEvent.click(await screen.findByRole('button', { name: '수정하기' }));

    expect(screen.getByLabelText('생일')).toHaveValue('1995-07-15');
    expect(screen.getByRole('radio', { name: '기획자' })).toBeChecked();
  });
});
