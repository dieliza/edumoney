import {afterEach,expect,it,vi} from 'vitest';
import {getGoalReminderStatus,requestGoalReminders,subscribeGoalReminders} from '../src/modules/goals/reminders';
const state=vi.hoisted(()=>({enable:vi.fn()}));
vi.mock('../src/modules/bills/services',()=>({enableReminders:state.enable}));
afterEach(()=>vi.clearAllMocks());
it('coalesces concurrent explicit permission gestures and notifies the current view',async()=>{state.enable.mockResolvedValue(true);const listener=vi.fn(),off=subscribeGoalReminders(listener);await Promise.all([requestGoalReminders(),requestGoalReminders()]);expect(state.enable).toHaveBeenCalledOnce();expect(listener).toHaveBeenCalledOnce();expect(getGoalReminderStatus().enabled).toBe(true);off();});
it('does not leave an unhandled rejection or pretend activation after OS failure',async()=>{state.enable.mockRejectedValue(Error('OS unavailable'));const result=await requestGoalReminders();expect(result.enabled).toBe(false);expect(result.message).toContain('Tus fechas se conservan');});
it('reports denial without altering dates or attempting another automatic request',async()=>{state.enable.mockResolvedValue(false);expect((await requestGoalReminders()).enabled).toBe(false);expect(state.enable).toHaveBeenCalledOnce();});
