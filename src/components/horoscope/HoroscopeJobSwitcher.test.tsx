/**
 * @jest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HoroscopeJobSwitcher } from './HoroscopeJobSwitcher';

describe('HoroscopeJobSwitcher', () => {
  it('라디오 그룹으로 세 직업군을 노출하고 현재 값을 체크한다', () => {
    render(
      <HoroscopeJobSwitcher value="developer" onChange={() => {}} onEdit={() => {}} />,
    );

    expect(screen.getByRole('radiogroup', { name: '직업군' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: '개발자' })).toBeChecked();
    expect(screen.getByRole('radio', { name: '기획자' })).not.toBeChecked();
  });

  it('다른 직업군 선택 시 해당 JobGroup으로 onChange를 호출한다', async () => {
    const onChange = jest.fn();
    render(<HoroscopeJobSwitcher value="developer" onChange={onChange} onEdit={() => {}} />);

    await userEvent.click(screen.getByRole('radio', { name: '디자이너' }));

    expect(onChange).toHaveBeenCalledWith('designer');
  });

  it('프로필 수정 버튼이 onEdit를 호출한다', async () => {
    const onEdit = jest.fn();
    render(<HoroscopeJobSwitcher value="planner" onChange={() => {}} onEdit={onEdit} />);

    await userEvent.click(screen.getByRole('button', { name: '프로필 수정' }));

    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it('disabled면 라디오가 비활성화된다', () => {
    render(
      <HoroscopeJobSwitcher value="planner" onChange={() => {}} onEdit={() => {}} disabled />,
    );

    expect(screen.getByRole('radio', { name: '개발자' })).toBeDisabled();
  });
});
