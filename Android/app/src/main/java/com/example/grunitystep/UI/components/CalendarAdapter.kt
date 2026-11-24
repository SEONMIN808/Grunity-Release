package com.example.grunitystep.UI.components

import android.graphics.Color
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ImageView
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView
import com.example.grunitystep.R

class CalendarAdapter(private val days: List<CalendarDay>) :
    RecyclerView.Adapter<CalendarAdapter.ViewHolder>() {

    class ViewHolder(view: View) : RecyclerView.ViewHolder(view) {
        val tvDayNumber: TextView = view.findViewById(R.id.tvDayNumber)
        val ivStamp: ImageView = view.findViewById(R.id.ivStamp)
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_calendar_day, parent, false)
        return ViewHolder(view)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val item = days[position]

        if (item.isCurrentMonth) {
            holder.tvDayNumber.text = item.dayString
            holder.tvDayNumber.visibility = View.VISIBLE

            holder.tvDayNumber.setTextColor(Color.parseColor("#333333"))

            if (item.isAchieved) {
                holder.ivStamp.visibility = View.VISIBLE
            } else {
                holder.ivStamp.visibility = View.INVISIBLE
            }
        } else {
            holder.tvDayNumber.visibility = View.INVISIBLE
            holder.ivStamp.visibility = View.INVISIBLE
        }
    }

    override fun getItemCount() = days.size
}

data class CalendarDay(
    val dayString: String,
    val isAchieved: Boolean,
    val isCurrentMonth: Boolean
)