import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage Hook', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  it('initializes with default value when localStorage is empty', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'default-value'));
    const [value] = result.current;
    
    expect(value).toBe('default-value');
  });

  it('initializes with value from localStorage when available', () => {
    localStorage.setItem('test-key', JSON.stringify('stored-value'));
    
    const { result } = renderHook(() => useLocalStorage('test-key', 'default-value'));
    const [value] = result.current;
    
    expect(value).toBe('stored-value');
  });

  it('updates localStorage when value changes', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'default-value'));
    const [, setValue] = result.current;
    
    act(() => {
      setValue('new-value');
    });
    
    expect(localStorage.getItem('test-key')).toBe(JSON.stringify('new-value'));
  });

  it('updates state when localStorage changes from another tab', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'default-value'));
    
    // Simulate storage event from another tab
    const event = new StorageEvent('storage', {
      key: 'test-key',
      newValue: JSON.stringify('updated-value'),
      oldValue: JSON.stringify('default-value'),
    });
    
    act(() => {
      window.dispatchEvent(event);
    });
    
    const [value] = result.current;
    expect(value).toBe('updated-value');
  });

  it('handles function updates', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 0));
    const [, setValue] = result.current;
    
    act(() => {
      setValue((prev: number) => prev + 1);
    });
    
    const [value] = result.current;
    expect(value).toBe(1);
  });
});
