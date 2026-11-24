package com.example.grunitystep.UI.components

import android.content.Context
import android.util.AttributeSet
import android.view.LayoutInflater
import android.view.View
import android.widget.LinearLayout
import com.example.grunitystep.R

class NavigationBarMobile @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0
) : LinearLayout(context, attrs, defStyleAttr) {

    companion object {
        const val NAV_HOME = "home"
        const val NAV_RECYCLE = "recycle"
        const val NAV_REUSE = "reuse"
        const val NAV_STEP = "step"
        const val NAV_MYPAGE = "mypage"
    }

    var onNavigationClick: ((String) -> Unit)? = null

    init {
        orientation = HORIZONTAL

        LayoutInflater.from(context)
            .inflate(R.layout.component_navigation_bar_mobile, this, true)

        findViewById<View>(R.id.navGrunity).setOnClickListener {
            onNavigationClick?.invoke(NAV_HOME)
        }

        findViewById<View>(R.id.navRecycle).setOnClickListener {
            onNavigationClick?.invoke(NAV_RECYCLE)
        }

        findViewById<View>(R.id.navReuse).setOnClickListener {
            onNavigationClick?.invoke(NAV_REUSE)
        }

        findViewById<View>(R.id.navStep).setOnClickListener {
            onNavigationClick?.invoke(NAV_STEP)
        }

        findViewById<View>(R.id.navMypage).setOnClickListener {
            onNavigationClick?.invoke(NAV_MYPAGE)
        }
    }
}