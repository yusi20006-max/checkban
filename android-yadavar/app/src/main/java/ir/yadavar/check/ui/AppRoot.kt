package ir.yadavar.check.ui

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.DateRange
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.List
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import ir.yadavar.check.ui.theme.Canvas
import ir.yadavar.check.ui.theme.Ink

private data class Tab(val route: String, val label: String, val icon: ImageVector)

private val tabs = listOf(
    Tab("today", "امروز", Icons.Filled.Home),
    Tab("calendar", "تقویم", Icons.Filled.DateRange),
    Tab("checks", "چک‌ها", Icons.Filled.List),
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AppRoot(vm: BoardViewModel = viewModel()) {
    val nav = rememberNavController()
    val backStack by nav.currentBackStackEntryAsState()
    val route = backStack?.destination?.route
    val showBars = route in tabs.map { it.route } || route == null
    var addOpen by remember { mutableStateOf(false) }
    val snackbar = remember { SnackbarHostState() }
    val message by vm.message.collectAsStateWithLifecycle()
    LaunchedEffect(message) {
        val text = message ?: return@LaunchedEffect
        snackbar.showSnackbar(text)
        vm.consumeMessage()
    }

    Scaffold(
        containerColor = Canvas,
        snackbarHost = { SnackbarHost(snackbar) },
        floatingActionButton = {
            if (showBars) {
                FloatingActionButton(onClick = { addOpen = true }, containerColor = Ink, contentColor = Color.White) {
                    Icon(Icons.Filled.Add, contentDescription = "ثبت چک")
                }
            }
        },
        bottomBar = {
            if (showBars) {
                NavigationBar(containerColor = Color.White) {
                    tabs.forEach { tab ->
                        NavigationBarItem(
                            selected = route == tab.route,
                            onClick = {
                                nav.navigate(tab.route) {
                                    popUpTo(nav.graph.findStartDestination().id) { saveState = true }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            },
                            icon = { Icon(tab.icon, contentDescription = tab.label) },
                            label = { Text(tab.label) },
                        )
                    }
                }
            }
        },
    ) { padding ->
        NavHost(navController = nav, startDestination = "today", modifier = Modifier.padding(padding)) {
            composable("today") {
                TodayScreen(vm, onOpen = { nav.navigate("detail/$it") }, onSettings = { nav.navigate("settings") })
            }
            composable("calendar") { CalendarScreen(vm) { nav.navigate("detail/$it") } }
            composable("checks") { ChecksScreen(vm) { nav.navigate("detail/$it") } }
            composable("detail/{id}") { entry ->
                DetailScreen(
                    id = entry.arguments?.getString("id").orEmpty(),
                    vm = vm,
                    onBack = { nav.popBackStack() },
                    onSettings = { nav.navigate("settings") },
                )
            }
            composable("settings") { SettingsScreen(vm) { nav.popBackStack() } }
        }
    }

    if (addOpen) {
        ModalBottomSheet(onDismissRequest = { addOpen = false }) {
            QuickAddSheet(onSave = { kind, amount, due, party, sayadi, bank, note, profile ->
                vm.add(kind, amount, due, party, sayadi, bank, note, profile)
                addOpen = false
            })
        }
    }
}
