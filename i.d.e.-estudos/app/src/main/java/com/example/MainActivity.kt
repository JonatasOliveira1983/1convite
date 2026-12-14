package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoStories
import androidx.compose.material.icons.filled.Book
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.WorkspacePremium
import androidx.compose.material.icons.outlined.AutoStories
import androidx.compose.material.icons.outlined.Book
import androidx.compose.material.icons.outlined.LocationOn
import androidx.compose.material.icons.outlined.WorkspacePremium
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.example.ui.IdeViewModel
import com.example.ui.screens.BaptismLocatorScreen
import com.example.ui.screens.CertificateScreen
import com.example.ui.screens.JournalScreen
import com.example.ui.screens.LessonDetailScreen
import com.example.ui.screens.TrailScreen
import com.example.ui.theme.IdeEstudosTheme

private const val ROUTE_TRAIL = "trail"
private const val ROUTE_JOURNAL = "journal"
private const val ROUTE_BAPTISM = "baptism"
private const val ROUTE_CERTIFICATE = "certificate"
private const val ROUTE_LESSON_PATTERN = "lesson/{lessonNumber}"

private fun lessonRoute(lessonNumber: Int): String = "lesson/$lessonNumber"

private data class TopLevelDestination(
    val route: String,
    val labelRes: Int,
    val selectedIcon: ImageVector,
    val unselectedIcon: ImageVector,
    val testTag: String
)

private val topLevelDestinations = listOf(
    TopLevelDestination(
        route = ROUTE_TRAIL,
        labelRes = R.string.nav_trail,
        selectedIcon = Icons.Filled.AutoStories,
        unselectedIcon = Icons.Outlined.AutoStories,
        testTag = "nav_trail"
    ),
    TopLevelDestination(
        route = ROUTE_JOURNAL,
        labelRes = R.string.nav_journal,
        selectedIcon = Icons.Filled.Book,
        unselectedIcon = Icons.Outlined.Book,
        testTag = "nav_journal"
    ),
    TopLevelDestination(
        route = ROUTE_BAPTISM,
        labelRes = R.string.nav_baptism,
        selectedIcon = Icons.Filled.LocationOn,
        unselectedIcon = Icons.Outlined.LocationOn,
        testTag = "nav_baptism"
    ),
    TopLevelDestination(
        route = ROUTE_CERTIFICATE,
        labelRes = R.string.nav_certificate,
        selectedIcon = Icons.Filled.WorkspacePremium,
        unselectedIcon = Icons.Outlined.WorkspacePremium,
        testTag = "nav_certificate"
    )
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            IdeEstudosTheme {
                IdeAppRoot()
            }
        }
    }
}

@Composable
fun IdeAppRoot(viewModel: IdeViewModel = viewModel()) {
    val navController = rememberNavController()
    val context = LocalContext.current
    val snackbarHostState = remember { SnackbarHostState() }

    val lessons by viewModel.lessons.collectAsStateWithLifecycle()
    val profile by viewModel.studentProfile.collectAsStateWithLifecycle()
    val completedCount by viewModel.completedCount.collectAsStateWithLifecycle()
    val podcastState by viewModel.podcastState.collectAsStateWithLifecycle()
    val locatorState by viewModel.locatorState.collectAsStateWithLifecycle()
    val baptismRequests by viewModel.baptismRequests.collectAsStateWithLifecycle()

    LaunchedEffect(Unit) {
        viewModel.snackbarEvents.collect { message ->
            snackbarHostState.showSnackbar(message)
        }
    }

    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route
    val showTopLevelNav = currentRoute in topLevelDestinations.map { it.route }

    fun navigateTopLevel(route: String) {
        viewModel.pausePodcast()
        navController.navigate(route) {
            popUpTo(navController.graph.findStartDestination().id) {
                saveState = true
            }
            launchSingleTop = true
            restoreState = true
        }
    }

    fun openLesson(lessonNumber: Int) {
        viewModel.openLesson(lessonNumber)
        navController.navigate(lessonRoute(lessonNumber)) {
            launchSingleTop = true
        }
    }

    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        val useNavRail = maxWidth >= 600.dp

        Scaffold(
            contentWindowInsets = WindowInsets.safeDrawing,
            snackbarHost = { SnackbarHost(hostState = snackbarHostState) },
            bottomBar = {
                if (showTopLevelNav && !useNavRail) {
                    NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                        topLevelDestinations.forEach { dest ->
                            val selected = currentRoute == dest.route
                            NavigationBarItem(
                                selected = selected,
                                onClick = { navigateTopLevel(dest.route) },
                                modifier = Modifier.testTag(dest.testTag),
                                icon = {
                                    Icon(
                                        imageVector = if (selected) dest.selectedIcon else dest.unselectedIcon,
                                        contentDescription = stringResource(dest.labelRes)
                                    )
                                },
                                label = { Text(stringResource(dest.labelRes)) }
                            )
                        }
                    }
                }
            }
        ) { innerPadding ->
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                if (showTopLevelNav && useNavRail) {
                    NavigationRail(
                        modifier = Modifier.fillMaxHeight(),
                        containerColor = MaterialTheme.colorScheme.surface
                    ) {
                        topLevelDestinations.forEach { dest ->
                            val selected = currentRoute == dest.route
                            NavigationRailItem(
                                selected = selected,
                                onClick = { navigateTopLevel(dest.route) },
                                modifier = Modifier.testTag(dest.testTag),
                                icon = {
                                    Icon(
                                        imageVector = if (selected) dest.selectedIcon else dest.unselectedIcon,
                                        contentDescription = stringResource(dest.labelRes)
                                    )
                                },
                                label = { Text(stringResource(dest.labelRes)) }
                            )
                        }
                    }
                }

                NavHost(
                    navController = navController,
                    startDestination = ROUTE_TRAIL,
                    modifier = Modifier.weight(1f)
                ) {
                    composable(ROUTE_TRAIL) {
                        TrailScreen(
                            lessons = lessons,
                            lastOpenedLesson = profile.lastOpenedLesson,
                            onLessonClick = ::openLesson,
                            onOpenBaptismClick = { navigateTopLevel(ROUTE_BAPTISM) }
                        )
                    }

                    composable(ROUTE_JOURNAL) {
                        JournalScreen(
                            lessons = lessons,
                            onOpenLesson = ::openLesson,
                            onUpdateReflection = { num, txt -> viewModel.saveReflection(num, txt) }
                        )
                    }

                    composable(ROUTE_BAPTISM) {
                        BaptismLocatorScreen(
                            locatorState = locatorState,
                            defaultStudentName = profile.fullName,
                            lastOpenedLesson = profile.lastOpenedLesson,
                            baptismRequests = baptismRequests,
                            onCepChange = viewModel::updateCepInput,
                            onRadiusChange = viewModel::setSearchRadius,
                            onSearchByCep = viewModel::searchChurchesByCep,
                            onSearchByGps = viewModel::searchChurchesByGps,
                            onResetMarcoZero = viewModel::resetToMarcoZero,
                            onSubmitBaptismRequest = viewModel::submitBaptismRequest,
                            onDeleteRequest = viewModel::deleteBaptismRequest
                        )
                    }

                    composable(ROUTE_CERTIFICATE) {
                        CertificateScreen(
                            completedCount = completedCount,
                            profile = profile,
                            formattedDate = viewModel.formatCertificateDate(profile.certificateIssuedAtMillis),
                            onSaveName = viewModel::updateStudentFullName,
                            onExportPdf = { viewModel.exportCertificatePdf(context) },
                            onShareImage = { viewModel.exportCertificateImage(context) },
                            onContinueStudies = { navigateTopLevel(ROUTE_TRAIL) }
                        )
                    }

                    composable(
                        route = ROUTE_LESSON_PATTERN,
                        arguments = listOf(navArgument("lessonNumber") { type = NavType.IntType })
                    ) { backStackEntry ->
                        val lessonNumber = backStackEntry.arguments?.getInt("lessonNumber") ?: 1
                        LaunchedEffect(lessonNumber) {
                            viewModel.openLesson(lessonNumber)
                        }
                        val currentItem = lessons.firstOrNull { it.lesson.lessonNumber == lessonNumber }
                            ?: lessons.first()

                        LessonDetailScreen(
                            item = currentItem,
                            podcastState = podcastState,
                            onBack = {
                                viewModel.pausePodcast()
                                navController.popBackStack()
                            },
                            onNavigateToLesson = { targetNum ->
                                viewModel.pausePodcast()
                                viewModel.openLesson(targetNum)
                                navController.navigate(lessonRoute(targetNum)) {
                                    popUpTo(ROUTE_TRAIL) { inclusive = false }
                                    launchSingleTop = true
                                }
                            },
                            onTogglePlayPause = viewModel::togglePodcastPlayPause,
                            onPlayFromLine = viewModel::playPodcastFromLine,
                            onPrevLine = viewModel::previousPodcastLine,
                            onNextLine = viewModel::nextPodcastLine,
                            onSetSpeed = viewModel::setPodcastSpeed,
                            onAnswerQuiz = { qIdx, optIdx ->
                                viewModel.answerQuiz(lessonNumber, qIdx, optIdx)
                            },
                            onSaveReflection = { text ->
                                viewModel.saveReflection(lessonNumber, text)
                            },
                            onExportPdf = {
                                viewModel.exportLessonPdf(context, currentItem)
                            },
                            onOpenChurchLocator = {
                                viewModel.pausePodcast()
                                navigateTopLevel(ROUTE_BAPTISM)
                            },
                            onCompleteLessonAndContinue = {
                                viewModel.pausePodcast()
                                viewModel.markLessonCompleted(lessonNumber, true)
                                if (lessonNumber < 28) {
                                    val next = lessonNumber + 1
                                    viewModel.openLesson(next)
                                    navController.navigate(lessonRoute(next)) {
                                        popUpTo(ROUTE_TRAIL) { inclusive = false }
                                        launchSingleTop = true
                                    }
                                } else {
                                    navigateTopLevel(ROUTE_CERTIFICATE)
                                }
                            }
                        )
                    }
                }
            }
        }
    }
}
