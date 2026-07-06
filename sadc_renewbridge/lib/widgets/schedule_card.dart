import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../models/load_shedding_schedule.dart';
import '../config/theme.dart';
import 'countdown_timer.dart';

class ScheduleCard extends StatelessWidget {
  final LoadSheddingSchedule schedule;

  const ScheduleCard({super.key, required this.schedule});

  @override
  Widget build(BuildContext context) {
    final dateStr = DateFormat('EEE, MMM d').format(schedule.date);
    final isToday = schedule.date.day == DateTime.now().day;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: _getStageColor(schedule.stage).withOpacity(0.1),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Text(
                    'Stage ${schedule.stage}',
                    style: TextStyle(
                      color: _getStageColor(schedule.stage),
                      fontWeight: FontWeight.w600,
                      fontSize: 12,
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                if (isToday)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: AppTheme.primaryGreen.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: const Text(
                      'TODAY',
                      style: TextStyle(
                        color: AppTheme.primaryGreen,
                        fontWeight: FontWeight.w600,
                        fontSize: 12,
                      ),
                    ),
                  ),
                const Spacer(),
                Text(
                  schedule.utility,
                  style: const TextStyle(
                    color: AppTheme.textSecondary,
                    fontSize: 12,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                const Icon(Icons.location_on_outlined,
                    size: 16, color: AppTheme.textSecondary),
                const SizedBox(width: 4),
                Text(
                  schedule.areaCode,
                  style: const TextStyle(
                    fontWeight: FontWeight.w600,
                    fontSize: 15,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                const Icon(Icons.calendar_today, size: 14, color: AppTheme.textSecondary),
                const SizedBox(width: 4),
                Text(
                  dateStr,
                  style: const TextStyle(color: AppTheme.textSecondary, fontSize: 13),
                ),
                const SizedBox(width: 16),
                const Icon(Icons.access_time, size: 14, color: AppTheme.textSecondary),
                const SizedBox(width: 4),
                Text(
                  '${schedule.startTime} - ${schedule.endTime}',
                  style: const TextStyle(
                    fontWeight: FontWeight.w600,
                    fontSize: 14,
                    color: AppTheme.dangerRed,
                  ),
                ),
              ],
            ),
            if (isToday && schedule.durationUntilStart.inSeconds > 0) ...[
              const Divider(height: 20),
              CountdownTimer(
                endTime: DateTime.now().add(schedule.durationUntilStart),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Color _getStageColor(int stage) {
    switch (stage) {
      case 1:
        return Colors.green;
      case 2:
        return AppTheme.primaryOrange;
      case 3:
        return Colors.deepOrange;
      case 4:
        return AppTheme.dangerRed;
      default:
        return Colors.black;
    }
  }
}
